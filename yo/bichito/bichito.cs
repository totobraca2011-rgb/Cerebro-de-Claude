// El bichito: una ventanita transparente que pasea por encima de la ventana de Claude.
// Solo mira dónde está esa ventana; no lee lo que hay adentro ni usa internet.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using Forms = System.Windows.Forms;

namespace Bichito
{
    static class Native
    {
        [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
        [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
        [StructLayout(LayoutKind.Sequential)] public struct LASTINPUT { public uint Size; public uint Time; }
        [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr h, uint flags);
        [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
        [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
        [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
        [DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref LASTINPUT i);
        [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int i);
        [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h, int i, int v);
        [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int size);
    }

    /// Los movimientos, sin ventana: por eso se pueden probar solos.
    public class Pet
    {
        public const double P = 6;            // tamaño de un píxel del dibujo
        public const double W = 12 * P, H = 8 * P;
        const int Land = 12;
        public const string Hello = "¡Hola Tomy!";
        static readonly double[] Squash = { 0, 0.4, 0.2, -0.3, -0.6, -0.4, 0.4, 1.2, 2, 2.4, 2.4, 2 };

        public double X, Y, AreaW, AreaH;
        public bool IsPlaced, IsHeld, IsFalling, IsPinned, HasBrick, IsHanging;
        public int Wave;
        readonly Random rnd;
        int n, land, wait, look, t, frames, walk;
        double fromX, fromY, toX, toY, vx, vy, lean, leanV, speed, throwX, gripX, gripY;
        bool isJumping, isDusty, isBlinking, toBrick;

        public Pet(int seed) { rnd = new Random(seed); }
        int Between(double a, double b) { return (int)((a + rnd.NextDouble() * (b - a)) / 0.04); }
        static double Clamp(double v, double lo, double hi) { return Math.Max(lo, Math.Min(v, hi)); }
        double Floor { get { return AreaH - H; } }

        public void Greet() { Wave = 100; if (wait < 130) wait = 130; walk = 0; }

        public void Grab(double x, double y)
        {
            IsHeld = true; IsFalling = isJumping = HasBrick = IsHanging = false; walk = 0;
            gripX = x - X; gripY = y - Y; lean = leanV = speed = throwX = 0;
        }

        public void Drag(double x, double y)
        {
            // Se acomoda hasta quedar colgando del mouse, y se hamaca como un péndulo.
            gripX += (W / 2 - gripX) * 0.3; gripY += (P / 2 - gripY) * 0.3;
            double nx = Clamp(x - gripX, 0, AreaW - W), s = nx - X;
            X = nx; Y = Clamp(y - gripY, 0, Floor);
            leanV = (leanV - (s - speed) * 0.02 - s * 0.0015 - lean * 0.11) * 0.9;
            lean = Clamp(lean + leanV, -0.55, 0.55);
            speed = s; throwX = throwX * 0.6 + s * 0.4;
        }

        public void Release()
        {
            IsHeld = false; IsPinned = true;
            // Pegado a un borde se queda agarrado; en cualquier otro lado, cae.
            if (Y < 10) { Y = 0; lean = 0; IsHanging = true; return; }
            bool isLeft = X < 10, isRight = X > AreaW - W - 10;
            if ((isLeft || isRight) && Math.Abs(throwX) < 6 && Y < Floor - 40) { X = isLeft ? 0 : AreaW - W; HasBrick = true; land = 4; isDusty = false; return; }
            Drop(Clamp(throwX, -14, 14));
        }

        /// Un clic sin arrastrar: vuelve a pasear, empezando con un salto.
        public void Poke() { IsHeld = false; IsPinned = false; wait = 0; walk = 0; }

        void Drop(double v) { IsFalling = true; HasBrick = IsHanging = false; vx = v; vy = 0; }

        void JumpAway()
        {
            double side = AreaW * 0.2;
            bool isLeft = rnd.Next(2) == 0;
            toBrick = rnd.NextDouble() < 0.3 && AreaH > 300;
            if (toBrick) { toX = isLeft ? 0 : AreaW - W; toY = AreaH * (0.15 + rnd.NextDouble() * 0.6); }
            else { toX = isLeft ? rnd.NextDouble() * side : AreaW - W - rnd.NextDouble() * side; toY = Floor; }
            toX = Clamp(toX, 0, AreaW - W); toY = Clamp(toY, 0, Floor);
            fromX = X; fromY = Y; t = 0; isJumping = true; HasBrick = IsHanging = false; Wave = 0;
            frames = (int)Clamp(14 + Math.Abs(toX - X) / 28 + Math.Abs(toY - Y) / 40, 14, 48);
        }

        string Pose() { return string.Join(",", X, Y, look, isBlinking, land, Wave > 0, Wave > 0 && n % 12 < 6, IsHanging && n % 16 < 8); }

        /// Un cuadro (40 ms). Devuelve si hay que redibujar.
        public bool Step(double areaW, double areaH)
        {
            bool isResized = areaW != AreaW || areaH != AreaH;
            bool wasOnFloor = Math.Abs(Y - Floor) < 1, wasRight = X >= AreaW - W - 1;
            AreaW = areaW; AreaH = areaH; n++;
            if (!IsPlaced) { X = AreaW - W - 40; Y = Floor; IsPlaced = true; wait = Between(6, 9); return true; }
            if (IsHeld) return true;
            if (isResized)
            {
                if (isJumping) { isJumping = false; Drop(0); }
                if (wasRight) X = AreaW - W;
                X = Clamp(X, 0, AreaW - W);
                Y = wasOnFloor ? Floor : Clamp(Y, 0, Floor);
            }
            if (IsFalling) { Fall(); return true; }
            if (isJumping)
            {
                double k = ++t / (double)frames, lift = 45 + Math.Abs(toX - fromX) / 9;
                X = fromX + (toX - fromX) * k;
                Y = Math.Max(0, fromY + (toY - fromY) * k - lift * 4 * k * (1 - k));
                if (t >= frames) { X = toX; Y = toY; HasBrick = toBrick; isJumping = false; land = 4; isDusty = false; wait = Between(9, 18); }
                return true;
            }
            string before = Pose();
            if (land > 0) land--;
            if (Wave > 0) Wave--;
            isBlinking = n % 95 < 4;
            if (n % 45 == 0) look = rnd.Next(-1, 2);
            if (!IsPinned)
            {
                if (walk != 0)
                {
                    int dir = Math.Sign(walk); walk -= dir; look = dir;
                    X = Clamp(X + dir * 1.5, 0, AreaW - W);
                }
                else if (n % 60 == 0 && !HasBrick && Wave == 0 && rnd.NextDouble() < 0.4)
                    walk = (X < AreaW * 0.5 ? (X > AreaW * 0.2 ? -1 : rnd.Next(2) * 2 - 1) : (X < AreaW * 0.75 ? 1 : rnd.Next(2) * 2 - 1)) * rnd.Next(20, 50);
                if (--wait <= 0) { JumpAway(); return true; }
            }
            return isResized || walk != 0 || before != Pose();
        }

        void Fall()
        {
            vy = Math.Min(vy + 1.4, 34); vx *= 0.98; lean *= 0.85;
            double nx = X + vx; X = Clamp(nx, 0, AreaW - W);
            if (X != nx) vx *= -0.5;
            Y += vy;
            if (Y < Floor) return;
            bool isHard = vy > 9;
            Y = Floor; IsFalling = false; lean = leanV = 0; isDusty = isHard; land = isHard ? Land : 4;
        }

        static readonly Brush Skin = Make("#D87756"), Eye = Make("#0B0705"), Dust = Make("#9A958C"), Wood = Make("#8A5A3C"), Dark = Make("#5E3A26"), Paper = Make("#FFF4E6"), Ink = Make("#3B2417");
        static Brush Make(string c) { var b = new SolidColorBrush((Color)ColorConverter.ConvertFromString(c)); b.Freeze(); return b; }

        /// Dibuja en coordenadas propias: (0,0) es la esquina de arriba a la izquierda del bichito.
        public void Draw(DrawingContext dc)
        {
            Action<double, double, double, double, Brush> px = (x, y, w, h, b) => { if (w > 0 && h > 0) dc.DrawRectangle(b, null, new Rect(Math.Round(x * P), Math.Round(y * P), Math.Round(w * P), Math.Round(h * P))); };
            int[] legs = { 2, 4, 7, 9 };
            double eyeH = isBlinking ? 0.34 : 1;
            Action<double, double> eyes = (x, y) => { px(x + 1, y + (1 - eyeH) / 2, 1, eyeH, Eye); px(x + 6, y + (1 - eyeH) / 2, 1, eyeH, Eye); };

            if (IsHeld || IsFalling || IsHanging)
            {
                double flap = IsFalling ? (n % 4 < 2 ? 0 : 1.2) : n % 16 < 8 ? 0 : 0.34;
                for (int row = 0; row < 6; row++) px(2 + lean * row, row, 8, 1, Skin);
                double armTop = IsHanging ? 0 : -0.8;
                px(0.2, armTop + (IsHanging ? 0 : flap), 2, 2, Skin);
                px(9.8, armTop + (IsHanging ? 0 : IsFalling ? 1.2 - flap : flap), 2, 2, Skin);
                int beat = n / (IsFalling ? 2 : 8);
                for (int i = 0; i < 4; i++) px(legs[i] + lean * 7 + ((i + beat) % 2 == 0 ? 0.34 : -0.34), 6, 1, IsFalling ? 1.7 : 2.2, Skin);
                eyes(2 + lean, 1);
                return;
            }
            if (isJumping)
            {
                px(2, 0, 8, 6, Skin); px(0, 0.5, 2, 2, Skin); px(10, 0.5, 2, 2, Skin);
                foreach (int l in legs) px(l, 6, 1, 1, Skin);
                eyes(2, 1);
                return;
            }
            double sq = land == 0 ? 0 : isDusty ? Squash[land - 1] : 0.67, down = Math.Max(0, sq), fat = down * 0.4;
            bool isUp = Wave > 0 && n % 12 < 6;
            px(2 - fat, sq, 8 + fat * 2, 6, Skin);
            px(-fat, 2 + sq, 2, 2, Skin);
            px(10 + fat, isUp ? 0 : 2 + sq, 2, 2, Skin);
            for (int i = 0; i < 4; i++)
            {
                double up = walk != 0 && (i + n / 4) % 2 == 0 ? 0.67 : 0;
                px(legs[i], 6 + sq, 1, 2 - sq - up, Skin);
            }
            eyes(2 + look * 0.5, 1 + sq);
            if (HasBrick) { px(0.5, 8, 11, 0.67, Wood); px(1, 8.67, 10, 0.5, Dark); }
            if (land > 0 && isDusty)
            {
                double k = 1 - land / (double)Land, size = 0.9 * (1 - k);
                foreach (int side in new[] { -1, 1 }) { px(6 + side * (5 + 3 * k), 7.2 - k * 1.6, size, size, Dust); px(6 + side * (5 + 1.8 * k), 7.2 - k * 3.2, size, size, Dust); }
            }
            if (Wave > 0)
            {
                var text = new FormattedText(Hello, System.Globalization.CultureInfo.CurrentCulture, FlowDirection.LeftToRight, new Typeface(new FontFamily("Consolas"), FontStyles.Normal, FontWeights.Bold, FontStretches.Normal), 13, Ink, 1.0);
                double w = text.Width + 16, left = X + W + 8 + w < AreaW ? W + 8 : -w - 8;
                dc.DrawRectangle(Paper, null, new Rect(left, 0, w, 22));
                dc.DrawText(text, new Point(left + 8, 3));
            }
        }
    }

    class Skin : FrameworkElement
    {
        public Pet Pet;
        public const double OX = 120, OY = 24;
        protected override void OnRender(DrawingContext dc)
        {
            if (!Pet.IsPlaced) return;
            dc.PushTransform(new TranslateTransform(OX, OY));
            Pet.Draw(dc);
            dc.Pop();
        }
    }

    public class PetWindow : Window
    {
        readonly Pet pet = new Pet(Environment.TickCount);
        readonly Skin skin = new Skin();
        readonly DispatcherTimer timer;
        readonly Forms.NotifyIcon tray;
        readonly Forms.ContextMenuStrip menu;
        readonly string log;
        readonly uint ownPid = (uint)Process.GetCurrentProcess().Id;
        IntPtr claude = IntPtr.Zero;
        int n;
        bool isDown, isDragged, isShown;
        Point downAt;
        DateTime lastSeen = DateTime.MinValue, claudeGone = DateTime.MaxValue;
        static readonly TimeSpan Away = TimeSpan.FromMinutes(15);

        public PetWindow(string logPath)
        {
            log = logPath;
            Title = "Bichito"; WindowStyle = WindowStyle.None; ResizeMode = ResizeMode.NoResize; AllowsTransparency = true;
            Background = Brushes.Transparent; Topmost = true; ShowInTaskbar = false; ShowActivated = false; Focusable = false;
            WindowStartupLocation = WindowStartupLocation.Manual;
            Width = Skin.OX * 2 + Pet.W; Height = Skin.OY + Pet.H + 14; Left = -4000; Top = -4000;
            skin.Pet = pet; Content = skin; Cursor = Cursors.Hand;
            RenderOptions.SetEdgeMode(skin, EdgeMode.Aliased);

            menu = new Forms.ContextMenuStrip();
            menu.Items.Add("Cerrar el bichito", null, delegate { Close(); });
            tray = new Forms.NotifyIcon { Text = "Bichito de Claude (clic derecho para cerrar)", Icon = MakeIcon(), ContextMenuStrip = menu, Visible = true };

            MouseLeftButtonDown += delegate { isDown = true; isDragged = false; downAt = CursorPoint(); CaptureMouse(); };
            MouseLeftButtonUp += delegate { ReleaseMouseCapture(); };
            LostMouseCapture += delegate { LetGo(); };
            MouseRightButtonUp += delegate { menu.Show(Forms.Cursor.Position); };
            Closed += delegate { timer.Stop(); tray.Visible = false; tray.Dispose(); };
            timer = new DispatcherTimer(DispatcherPriority.Render) { Interval = TimeSpan.FromMilliseconds(40) };
            timer.Tick += delegate { Tick(); };
            timer.Start();
        }

        protected override void OnSourceInitialized(EventArgs e)
        {
            base.OnSourceInitialized(e);
            IntPtr h = new WindowInteropHelper(this).Handle;
            // Que no le robe el teclado a Claude ni aparezca en Alt+Tab.
            Native.SetWindowLong(h, -20, Native.GetWindowLong(h, -20) | 0x08000000 | 0x80);
        }

        void LetGo()
        {
            if (!isDown) return;
            isDown = false;
            if (isDragged) pet.Release(); else pet.Poke();
        }

        Point ToDip(double x, double y)
        {
            var src = PresentationSource.FromVisual(this);
            return src == null ? new Point(x, y) : src.CompositionTarget.TransformFromDevice.Transform(new Point(x, y));
        }
        Point CursorPoint() { Native.POINT p; Native.GetCursorPos(out p); return ToDip(p.X, p.Y); }

        static bool IsClaude(IntPtr h)
        {
            uint pid; Native.GetWindowThreadProcessId(h, out pid);
            try { using (var p = Process.GetProcessById((int)pid)) return string.Equals(p.ProcessName, "claude", StringComparison.OrdinalIgnoreCase); }
            catch (ArgumentException) { return false; }
            catch (InvalidOperationException) { return false; }
        }

        /// ¿Está Claude adelante? Si no, el bichito se esconde.
        bool FindClaude()
        {
            IntPtr front = Native.GetAncestor(Native.GetForegroundWindow(), 3);
            if (front == IntPtr.Zero) return isShown && isDown;
            uint pid; Native.GetWindowThreadProcessId(front, out pid);
            if (pid == ownPid) return isShown;
            if (front != claude && IsClaude(front)) claude = front;
            return front == claude && !Native.IsIconic(claude);
        }

        void Tick()
        {
            n++;
            if (n % 5 == 1) CheckVisible();
            if (!isShown) return;
            Native.RECT r;
            if (Native.DwmGetWindowAttribute(claude, 9, out r, 16) != 0 && !Native.GetWindowRect(claude, out r)) return;
            Point a = ToDip(r.Left, r.Top), b = ToDip(r.Right, r.Bottom);
            if (b.X - a.X < 300 || b.Y - a.Y < 200) return;
            if (isDown)
            {
                Point c = CursorPoint();
                if (!isDragged && (c - downAt).Length > 5) { isDragged = true; pet.Grab(downAt.X - a.X, downAt.Y - a.Y); }
                if (isDragged) pet.Drag(c.X - a.X, c.Y - a.Y);
            }
            bool isChanged = pet.Step(b.X - a.X, b.Y - a.Y);
            double left = Math.Round(a.X + pet.X - Skin.OX), top = Math.Round(a.Y + pet.Y - Skin.OY);
            if (Left != left) Left = left;
            if (Top != top) Top = top;
            if (isChanged) skin.InvalidateVisual();
            if (log != null && n % 25 == 0) File.AppendAllText(log, string.Format("visible area={0:0}x{1:0} pos={2:0},{3:0} mem={4}MB cpu={5:0.0}s\r\n", pet.AreaW, pet.AreaH, pet.X, pet.Y, Process.GetCurrentProcess().WorkingSet64 / 1048576, Process.GetCurrentProcess().TotalProcessorTime.TotalSeconds));
        }

        void CheckVisible()
        {
            bool isFront = FindClaude();
            if (isFront != isShown && !(isDown && isShown))
            {
                isShown = isFront;
                Visibility = isFront ? Visibility.Visible : Visibility.Hidden;
                if (isFront) { Topmost = false; Topmost = true; }
            }
            if (isShown)
            {
                // Saluda al abrirlo, o cuando volvés tras 15 minutos sin tocar nada.
                var i = new Native.LASTINPUT { Size = 8 };
                Native.GetLastInputInfo(ref i);
                DateTime input = DateTime.Now - TimeSpan.FromMilliseconds(unchecked((uint)Environment.TickCount - i.Time));
                if (lastSeen == DateTime.MinValue || input - lastSeen > Away) pet.Greet();
                if (input > lastSeen) lastSeen = input;
                claudeGone = DateTime.MaxValue;
            }
            // Si cerraste Claude, se cierra solo al minuto.
            if (claude != IntPtr.Zero && !Native.IsWindow(claude))
            {
                if (claudeGone == DateTime.MaxValue) claudeGone = DateTime.Now;
                else if (DateTime.Now - claudeGone > TimeSpan.FromMinutes(1)) Close();
            }
        }

        static System.Drawing.Icon MakeIcon()
        {
            using (var bmp = new System.Drawing.Bitmap(32, 32))
            using (var g = System.Drawing.Graphics.FromImage(bmp))
            using (var body = new System.Drawing.SolidBrush(System.Drawing.Color.FromArgb(0xD8, 0x77, 0x56)))
            {
                foreach (var r in new[] { new[] { 6, 6, 20, 15 }, new[] { 1, 11, 5, 5 }, new[] { 26, 11, 5, 5 }, new[] { 6, 21, 3, 5 }, new[] { 11, 21, 3, 5 }, new[] { 18, 21, 3, 5 }, new[] { 23, 21, 3, 5 } })
                    g.FillRectangle(body, r[0], r[1], r[2], r[3]);
                g.FillRectangle(System.Drawing.Brushes.Black, 9, 9, 3, 3); g.FillRectangle(System.Drawing.Brushes.Black, 20, 9, 3, 3);
                return System.Drawing.Icon.FromHandle(bmp.GetHicon());
            }
        }
    }

    public static class Program
    {
        public static void Run(string logPath)
        {
            bool isFirst;
            using (var one = new Mutex(true, "BichitoDeClaude", out isFirst))
            {
                if (!isFirst) return;
                var app = new Application { ShutdownMode = ShutdownMode.OnMainWindowClose };
                app.Run(new PetWindow(logPath));
            }
        }

        static void Check(bool ok, string what, List<string> bad) { Console.WriteLine((ok ? "bien  " : "MAL   ") + what); if (!ok) bad.Add(what); }

        /// Prueba los movimientos sin abrir ventanas y dibuja una lámina.
        public static int Test(string png)
        {
            var bad = new List<string>();
            const double aw = 1200, ah = 700;
            bool isInside = true, isMiddle = false; var spots = new HashSet<string>();
            for (int seed = 0; seed < 20; seed++)
            {
                var p = new Pet(seed); string last = "";
                for (int i = 0; i < 6000; i++)
                {
                    p.Step(aw, ah);
                    if (p.X < 0 || p.Y < 0 || p.X > aw - Pet.W || p.Y > ah - Pet.H) isInside = false;
                    string now = p.X + "," + p.Y;
                    if (now == last) { spots.Add(now); if (p.X > aw * 0.3 && p.X < aw * 0.65) isMiddle = true; }
                    last = now;
                }
            }
            Check(isInside, "nunca se sale de la ventana de Claude", bad);
            Check(!isMiddle, "paseando no descansa en el medio del chat", bad);
            Check(spots.Count > 100, "va cambiando de lugar (" + spots.Count + " lugares)", bad);

            Func<Pet> fresh = () => { var p = new Pet(1); p.Step(aw, ah); return p; };
            Action<Pet, double, double, int> move = (p, x, y, k) => { double sx = p.X + 36, sy = p.Y + 3; for (int i = 1; i <= k; i++) { p.Drag(sx + (x - sx) * i / k, sy + (y - sy) * i / k); p.Step(aw, ah); } };

            var d = fresh(); d.Grab(d.X + 30, d.Y + 20); move(d, 600, 200, 15);
            for (int i = 0; i < 200; i++) { d.Drag(600, 200); d.Step(aw, ah); }
            Check(Math.Abs(d.X + 36 - 600) < 2 && Math.Abs(d.Y - 197) < 2, "cuelga justo del mouse", bad);
            d.Release(); int fall = 0; while (d.IsFalling && fall < 500) { d.Step(aw, ah); fall++; }
            Check(d.Y == ah - Pet.H, "al soltarlo cae al piso (" + fall * 40 + " ms)", bad);
            double rest = d.X; for (int i = 0; i < 5000; i++) d.Step(aw, ah);
            Check(d.X == rest && d.IsPinned, "se queda donde cayó", bad);
            d.Poke(); for (int i = 0; i < 60; i++) d.Step(aw, ah);
            Check(d.X != rest, "un toque lo manda a pasear", bad);
            var e = fresh(); e.Grab(e.X, e.Y); move(e, 500, 0, 20); for (int i = 0; i < 30; i++) e.Drag(500, 0); e.Release();
            Check(e.IsHanging && !e.IsFalling, "soltado arriba de todo queda colgado", bad);
            var f = fresh(); f.Grab(f.X, f.Y); move(f, 0, 300, 20); for (int i = 0; i < 30; i++) f.Drag(0, 300); f.Release();
            Check(f.HasBrick && f.X == 0, "soltado contra el costado se queda ahí", bad);
            f.Step(900, 200); Check(f.Y <= 200 - Pet.H && f.X <= 900 - Pet.W, "si achicás la ventana sigue adentro", bad);

            var shots = new List<KeyValuePair<string, Action<DrawingContext>>>();
            Action<string, Pet> snap = (name, p) => { var g = new DrawingGroup(); using (var c = g.Open()) p.Draw(c); shots.Add(new KeyValuePair<string, Action<DrawingContext>>(name, dc => dc.DrawDrawing(g))); };
            var s = fresh(); snap("Parado", s); s.Greet(); s.Step(aw, ah); s.Step(aw, ah); snap("Saludo", s);
            var h = fresh(); h.Grab(h.X + 30, h.Y + 20); move(h, 700, 300, 20); for (int i = 0; i < 200; i++) h.Drag(700, 300); snap("Colgando", h);
            move(h, 500, 300, 5); snap("Balanceo izquierda", h); move(h, 800, 300, 6); snap("Balanceo derecha", h);
            for (int i = 0; i < 90; i++) h.Drag(800, 300); h.Release(); for (int i = 0; i < 6; i++) h.Step(aw, ah); snap("Cayendo", h);
            while (h.IsFalling) h.Step(aw, ah); snap("Golpe", h); for (int i = 0; i < 6; i++) h.Step(aw, ah); snap("Aterrizaje", h);
            snap("Colgado de arriba", e); snap("En el costado", f);
            var v = new DrawingVisual(); RenderOptions.SetEdgeMode(v, EdgeMode.Aliased);
            using (var dc = v.RenderOpen())
            {
                dc.DrawRectangle(new SolidColorBrush(Color.FromRgb(0x26, 0x26, 0x24)), null, new Rect(0, 0, 1300, 320));
                for (int i = 0; i < shots.Count; i++)
                {
                    double x = i % 5 * 260, y = i / 5 * 160;
                    dc.DrawText(new FormattedText(shots[i].Key, System.Globalization.CultureInfo.CurrentCulture, FlowDirection.LeftToRight, new Typeface("Segoe UI"), 13, Brushes.LightGray, 1.0), new Point(x + 8, y + 6));
                    dc.PushTransform(new TranslateTransform(x + 130, y + 70)); shots[i].Value(dc); dc.Pop();
                }
            }
            var bmp = new RenderTargetBitmap(1300, 320, 96, 96, PixelFormats.Pbgra32); bmp.Render(v);
            var enc = new PngBitmapEncoder(); enc.Frames.Add(BitmapFrame.Create(bmp));
            using (var o = File.Create(png)) enc.Save(o);
            return bad.Count;
        }
    }
}
