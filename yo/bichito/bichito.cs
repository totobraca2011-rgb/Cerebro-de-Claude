// La ventanita transparente que lleva a la mascota por encima de la ventana de Claude.
// Solo mira dónde está esa ventana y el mouse; no lee lo que hay adentro ni usa internet.
using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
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
        [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
        [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
        [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT p);
        [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
        [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int key);
        [DllImport("user32.dll")] public static extern bool GetLastInputInfo(ref LASTINPUT i);
        [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr h, int i);
        [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h, int i, int v);
        [DllImport("kernel32.dll")] public static extern bool SetProcessWorkingSetSize(IntPtr p, IntPtr min, IntPtr max);
        [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out RECT r, int size);
    }

    class Skin : FrameworkElement
    {
        public Pet Pet;
        public const double OX = 215, OY = 90;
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
        readonly string log, settings;
        readonly string notes = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".claude", "bichito");
        readonly uint ownPid = (uint)Process.GetCurrentProcess().Id;
        IntPtr claude = IntPtr.Zero;
        int n;
        bool isDown, isDragged, isShown, isDismissed;
        Point downAt;
        Native.POINT? put;                            // dónde dejó el mouse la última vez
        DateTime lastSeen = DateTime.MinValue;
        static readonly TimeSpan Away = TimeSpan.FromMinutes(15), Fast = TimeSpan.FromMilliseconds(40), Slow = TimeSpan.FromMilliseconds(500);

        public PetWindow(string folder, string logPath)
        {
            log = logPath; settings = Path.Combine(folder, "ajustes.txt");
            string phrases = Path.Combine(folder, "frases.txt");
            if (File.Exists(phrases))
            {
                var lines = File.ReadAllLines(phrases, Encoding.UTF8).Select(l => l.Trim()).Where(l => l != "" && !l.StartsWith("#")).ToArray();
                if (lines.Length > 0) pet.Phrases = lines;
            }
            pet.IsQuiet = File.Exists(settings) && File.ReadAllText(settings).Contains("tranquilo");

            Title = "Bichito"; WindowStyle = WindowStyle.None; ResizeMode = ResizeMode.NoResize; AllowsTransparency = true;
            Background = Brushes.Transparent; Topmost = true; ShowInTaskbar = false; ShowActivated = false; Focusable = false;
            WindowStartupLocation = WindowStartupLocation.Manual;
            Width = Skin.OX * 2 + Pet.W; Height = Skin.OY + Pet.H + 14; Left = -4000; Top = -4000;
            skin.Pet = pet; Content = skin; Cursor = Cursors.Hand;
            RenderOptions.SetEdgeMode(skin, EdgeMode.Aliased);

            menu = new Forms.ContextMenuStrip();
            var quiet = new Forms.ToolStripMenuItem("Tranquilo (sin bromas ni frases)") { CheckOnClick = true, Checked = pet.IsQuiet };
            quiet.CheckedChanged += delegate { pet.IsQuiet = quiet.Checked; File.WriteAllText(settings, quiet.Checked ? "tranquilo" : "normal"); };
            menu.Items.Add(quiet);
            menu.Items.Add("Esconder hasta que vuelva a abrir Claude", null, delegate { isDismissed = true; SetShown(false); });
            menu.Items.Add("Cerrar del todo", null, delegate { Close(); });
            tray = new Forms.NotifyIcon { Text = "Bichito de Claude (clic derecho: opciones)", Icon = MakeIcon(), ContextMenuStrip = menu, Visible = true };

            MouseLeftButtonDown += delegate { isDown = true; isDragged = false; downAt = CursorPoint(); CaptureMouse(); };
            MouseLeftButtonUp += delegate { ReleaseMouseCapture(); };
            LostMouseCapture += delegate { LetGo(); };
            MouseRightButtonUp += delegate { menu.Show(Forms.Cursor.Position); };
            timer = new DispatcherTimer(DispatcherPriority.Render) { Interval = Fast };
            timer.Tick += delegate { Tick(); };
            Closed += delegate { timer.Stop(); tray.Visible = false; tray.Dispose(); };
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

        Point Convert(double x, double y, bool toDevice)
        {
            var src = PresentationSource.FromVisual(this);
            if (src == null) return new Point(x, y);
            return (toDevice ? src.CompositionTarget.TransformToDevice : src.CompositionTarget.TransformFromDevice).Transform(new Point(x, y));
        }
        Point CursorPoint() { Native.POINT p; Native.GetCursorPos(out p); return Convert(p.X, p.Y, false); }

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
            // Claude se cerró: lo de "esconder hasta que vuelva a abrir" ya se cumplió.
            if (claude != IntPtr.Zero && !Native.IsWindowVisible(claude)) { claude = IntPtr.Zero; isDismissed = false; }
            IntPtr front = Native.GetAncestor(Native.GetForegroundWindow(), 3);
            if (front == IntPtr.Zero) return isShown;
            uint pid; Native.GetWindowThreadProcessId(front, out pid);
            if (pid == ownPid) return isShown;
            if (front != claude && IsClaude(front)) claude = front;
            return front == claude && !Native.IsIconic(claude) && !isDismissed;
        }

        void SetShown(bool show)
        {
            if (show == isShown) return;
            isShown = show;
            Visibility = show ? Visibility.Visible : Visibility.Hidden;
            timer.Interval = show ? Fast : Slow;
            if (show) { Topmost = false; Topmost = true; }
            else
            {
                pet.LetCursorGo(); put = null;
                // Escondido casi no ocupa memoria.
                Native.SetProcessWorkingSetSize(Process.GetCurrentProcess().Handle, new IntPtr(-1), new IntPtr(-1));
            }
        }

        static bool IsAnyButtonDown() { return Native.GetAsyncKeyState(1) < 0 || Native.GetAsyncKeyState(2) < 0 || Native.GetAsyncKeyState(4) < 0; }

        static double IdleSeconds()
        {
            var i = new Native.LASTINPUT { Size = 8 };
            Native.GetLastInputInfo(ref i);
            return unchecked((uint)Environment.TickCount - i.Time) / 1000.0;
        }

        /// Claude Code deja un papelito por chat mientras trabaja (ver avisar.ps1).
        /// Si lo cortan no avisa: por eso, tras 3 minutos sin novedades en el chat, no cuenta.
        bool IsClaudeWorking()
        {
            try
            {
                if (!Directory.Exists(notes)) return false;
                DateTime since = DateTime.UtcNow - TimeSpan.FromMinutes(3);
                foreach (string note in Directory.GetFiles(notes, "*.txt"))
                {
                    if (File.GetLastWriteTimeUtc(note) > since) return true;
                    string chat = File.ReadAllText(note, Encoding.UTF8).Trim();
                    if (chat != "" && File.Exists(chat) && File.GetLastWriteTimeUtc(chat) > since) return true;
                }
            }
            catch (IOException) { return pet.IsWorking; }
            catch (UnauthorizedAccessException) { return pet.IsWorking; }
            return false;
        }

        void Tick()
        {
            n++;
            if ((!isShown || n % 5 == 1) && !(isDown && isShown)) { SetShown(FindClaude()); if (isShown) CheckHello(); }
            if (!isShown || claude == IntPtr.Zero) return;
            if (n % 12 == 0) pet.IsWorking = IsClaudeWorking();
            Native.RECT r;
            if (Native.DwmGetWindowAttribute(claude, 9, out r, 16) != 0 && !Native.GetWindowRect(claude, out r)) return;
            Point a = Convert(r.Left, r.Top, false), b = Convert(r.Right, r.Bottom, false), c = CursorPoint();
            double w = b.X - a.X, h = b.Y - a.Y;
            if (w < 300 || h < 200) return;
            if (isDown)
            {
                if (!isDragged && (c - downAt).Length > 5) { isDragged = true; pet.Grab(downAt.X - a.X, downAt.Y - a.Y); }
                if (isDragged) pet.Drag(c.X - a.X, c.Y - a.Y);
            }
            // Bromas: solo si está Tomy, con el mouse quieto sobre Claude y sin escribir ni apretar nada.
            var rel = new Point(c.X - a.X, c.Y - a.Y);
            double idle = IdleSeconds();
            bool canPrank = !IsAnyButtonDown() && idle > 3 && idle < 60 && rel.X > 120 && rel.Y > 120 && rel.X < w - 120 && rel.Y < h - 120;
            bool isChanged = pet.Step(w, h, canPrank ? rel : (Point?)null);
            MoveCursor(a);
            double left = Math.Round(a.X + pet.X - Skin.OX), top = Math.Round(a.Y + pet.Y - Skin.OY);
            if (Left != left) Left = left;
            if (Top != top) Top = top;
            if (isChanged) skin.InvalidateVisual();
            if (log != null && n % 25 == 0)
                using (var me = Process.GetCurrentProcess())
                    File.AppendAllText(log, string.Format("area={0:0}x{1:0} pos={2:0},{3:0} hace={4} dice={5} mem={6}MB cpu={7:0.0}s\r\n", w, h, pet.X, pet.Y, pet.Doing, pet.Said, me.WorkingSet64 / 1048576, me.TotalProcessorTime.TotalSeconds));
        }

        /// La broma del mouse. Lo mueve, nunca hace clic, y lo suelta si Tomy tironea o aprieta algo.
        void MoveCursor(Point origin)
        {
            if (!pet.Cursor.HasValue) { put = null; return; }
            Native.POINT now; Native.GetCursorPos(out now);
            bool isFighting = put.HasValue && Math.Abs(now.X - put.Value.X) + Math.Abs(now.Y - put.Value.Y) > 25;
            if (isFighting || IsAnyButtonDown()) { pet.LetCursorGo(); put = null; return; }
            Point p = Convert(origin.X + pet.Cursor.Value.X, origin.Y + pet.Cursor.Value.Y, true);
            put = new Native.POINT { X = (int)p.X, Y = (int)p.Y };
            Native.SetCursorPos(put.Value.X, put.Value.Y);
        }

        /// Saluda al abrir Claude, o cuando volvés tras 15 minutos sin tocar nada.
        void CheckHello()
        {
            DateTime input = DateTime.Now - TimeSpan.FromSeconds(IdleSeconds());
            if (lastSeen == DateTime.MinValue || input - lastSeen > Away) pet.Greet();
            if (input > lastSeen) lastSeen = input;
        }

        static System.Drawing.Icon MakeIcon()
        {
            using (var bmp = new System.Drawing.Bitmap(32, 32))
            using (var g = System.Drawing.Graphics.FromImage(bmp))
            using (var body = new System.Drawing.SolidBrush(System.Drawing.Color.FromArgb(0xD8, 0x77, 0x56)))
            {
                foreach (var r in new[] { new[] { 7, 5, 18, 1 }, new[] { 6, 6, 20, 15 }, new[] { 1, 11, 5, 5 }, new[] { 26, 11, 5, 5 }, new[] { 7, 21, 3, 5 }, new[] { 11, 21, 3, 5 }, new[] { 18, 21, 3, 5 }, new[] { 22, 21, 3, 5 } })
                    g.FillRectangle(body, r[0], r[1], r[2], r[3]);
                g.FillRectangle(System.Drawing.Brushes.Black, 10, 9, 3, 4); g.FillRectangle(System.Drawing.Brushes.Black, 19, 9, 3, 4);
                return System.Drawing.Icon.FromHandle(bmp.GetHicon());
            }
        }
    }

    public static class Program
    {
        public static void Run(string folder, string logPath)
        {
            bool isFirst;
            using (var one = new Mutex(true, logPath == null ? "BichitoDeClaude" : "BichitoDeClaudePrueba", out isFirst))
            {
                if (!isFirst) return;
                var app = new Application { ShutdownMode = ShutdownMode.OnMainWindowClose };
                app.Run(new PetWindow(folder, logPath));
            }
        }
    }
}
