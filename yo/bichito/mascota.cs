// La mascota: cómo se mueve, qué hace y cómo se dibuja. No sabe nada de ventanas.
using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Media;

namespace Bichito
{
    public enum Act { None, Bored, Paddle, Sleep, Knocked, Cover, Heist, Work }

    public class Pet
    {
        public const double P = 3;                    // tamaño de un píxel del dibujo
        public const double W = 24 * P, H = 16 * P;
        const int Land = 12;
        const int Lid = 24;                           // cuadros que tarda en sacar o guardar la compu
        const double HardFall = 300;                  // de más alto que esto, queda tirado
        static readonly double[] Squash = { 0, 0.8, 0.4, -0.6, -1.2, -0.8, 0.8, 2.4, 4, 4.8, 4.8, 4 };

        public double X, Y, AreaW, AreaH;
        public bool IsPlaced, IsHeld, IsFalling, IsPinned, HasBrick, IsHanging, IsJumping, IsQuiet, IsWorking;
        public Act Doing;
        public string Said;
        public Point? Cursor;                         // si no es nulo, dónde quiere llevar el mouse
        public string[] Phrases = { "¿Un matecito?" };

        readonly Random rnd;
        int n, land, wait, look, t, frames, walk, wave, lid, sayLeft, actLeft, a, talkIn, prankIn, bounce;
        double fromX, fromY, toX, toY, vx, vy, lean, leanV, speed, throwX, gripX, gripY, fallFrom, heistX, heistY, bounceH;
        bool isDusty, isBlinking, toBrick, isThrown, isFlipped;
        Act next;
        string lastPhrase;

        public Pet(int seed)
        {
            rnd = new Random(seed);
            talkIn = Ticks(180, 360);
            prankIn = Ticks(15 * 60, 30 * 60);
        }

        int Ticks(double a, double b) { return (int)((a + rnd.NextDouble() * (b - a)) / 0.04); }
        static double Clamp(double v, double lo, double hi) { return Math.Max(lo, Math.Min(v, hi)); }
        double Floor { get { return AreaH - H; } }
        bool IsBusy { get { return IsHeld || IsFalling || IsJumping; } }

        public void Say(string text) { Said = text; sayLeft = 60 + text.Length * 3; }
        public void Greet() { if (Doing != Act.None) Stop(); wave = 100; walk = 0; wait = Math.Max(wait, 150); Say("¡Hola Tomy!"); }

        void Stop() { Doing = Act.None; Cursor = null; a = 0; lid = 0; }
        void Start(Act act, int ticks)
        {
            Doing = act; actLeft = ticks; a = 0; walk = 0; land = 0; bounce = 0; bounceH = 14;
            // La paleta va para el lado donde hay lugar.
            isFlipped = (act == Act.Paddle || act == Act.Work) && X + W + 40 > AreaW;
        }

        public void Grab(double x, double y)
        {
            Stop(); IsHeld = true; IsFalling = IsJumping = HasBrick = IsHanging = false; walk = 0; Said = null;
            gripX = x - X; gripY = y - Y; lean = leanV = speed = throwX = 0;
        }

        public void Drag(double x, double y)
        {
            // Se acomoda hasta quedar colgando del mouse, y se hamaca como un péndulo.
            gripX += (W / 2 - gripX) * 0.3; gripY += (P - gripY) * 0.3;
            double nx = Clamp(x - gripX, 0, AreaW - W), s = nx - X;
            X = nx; Y = Clamp(y - gripY, 0, Floor);
            leanV = (leanV - (s - speed) * 0.02 - s * 0.0015 - lean * 0.11) * 0.9;
            lean = Clamp(lean + leanV, -0.55, 0.55);
            speed = s; throwX = throwX * 0.6 + s * 0.4;
        }

        public void Release()
        {
            IsHeld = false; IsPinned = false;
            // Pegado a un borde se queda agarrado; en cualquier otro lado, cae.
            if (Y < 10) { Y = 0; lean = 0; IsHanging = IsPinned = true; return; }
            bool isLeft = X < 10, isRight = X > AreaW - W - 10;
            if ((isLeft || isRight) && Math.Abs(throwX) < 6 && Y < Floor - 40)
            {
                X = isLeft ? 0 : AreaW - W; HasBrick = IsPinned = true; land = 4; isDusty = false; wait = Ticks(15, 30);
                return;
            }
            Drop(Clamp(throwX, -14, 14)); isThrown = true;
        }

        /// Un clic sin arrastrar.
        public void Poke()
        {
            if (Doing == Act.Knocked) { Say("Dejame un ratito..."); return; }
            if (Doing == Act.Sleep) { Stop(); Say("¡¿Eh?! No dormía."); wait = Ticks(6, 10); return; }
            if (Doing == Act.Work) { Say("¡Pará, que estoy laburando!"); return; }
            Stop(); IsPinned = false; walk = 0; wait = 0; next = Act.None;
        }

        void Drop(double v) { Stop(); IsFalling = true; isThrown = false; HasBrick = IsHanging = false; vx = v; vy = 0; fallFrom = Y; }

        void JumpTo(double x, double y, bool brick, Act then)
        {
            Stop(); next = then; toBrick = brick;
            toX = Clamp(x, 0, AreaW - W); toY = Clamp(y, 0, Floor);
            fromX = X; fromY = Y; t = 0; IsJumping = true; HasBrick = IsHanging = false; wave = 0; walk = 0;
            frames = (int)Clamp(14 + Math.Abs(toX - X) / 28 + Math.Abs(toY - Y) / 40, 14, 48);
        }

        void JumpAway()
        {
            double side = AreaW * 0.2;
            bool isLeft = rnd.Next(2) == 0;
            if (rnd.NextDouble() < 0.3 && AreaH > 300) JumpTo(isLeft ? 0 : AreaW, AreaH * (0.15 + rnd.NextDouble() * 0.6), true, Act.None);
            else JumpTo(isLeft ? rnd.NextDouble() * side : AreaW - W - rnd.NextDouble() * side, Floor, false, Act.None);
        }

        /// Una broma. `cursor` es dónde está el mouse, relativo a la ventana.
        public void Prank(Point cursor, bool isHeist)
        {
            if (isHeist) JumpTo(cursor.X - 21 * P, cursor.Y - 2 * P, false, Act.Heist);
            else JumpTo(cursor.X - W / 2, cursor.Y - H / 2, true, Act.Cover);
        }

        /// El mouse se resistió o apretó un botón: lo suelta ya.
        public void LetCursorGo()
        {
            Cursor = null;
            if (Doing == Act.Heist) { Say("¡Bueno, bueno, tomá!"); Drop(0); wait = Ticks(8, 15); }
            else if (IsJumping && next == Act.Heist) next = Act.None;
        }

        string Pose() { return string.Join(",", X, Y, look, isBlinking, land, wave > 0 && n % 12 < 6, Said, IsHanging && n % 16 < 8, Doing != Act.None ? n : 0); }

        /// Un cuadro (40 ms). `cursor` nulo: ahora no se puede hacer bromas. Devuelve si hay que redibujar.
        public bool Step(double areaW, double areaH, Point? cursor)
        {
            bool isResized = areaW != AreaW || areaH != AreaH;
            bool wasOnFloor = Math.Abs(Y - Floor) < 1, wasRight = X >= AreaW - W - 1;
            AreaW = areaW; AreaH = areaH; n++;
            if (!IsPlaced) { X = AreaW - W - 40; Y = Floor; IsPlaced = true; wait = Ticks(6, 9); return true; }
            if (sayLeft > 0 && --sayLeft == 0) Said = null;
            if (IsHeld) return true;
            if (isResized)
            {
                if (IsJumping) { IsJumping = false; Drop(0); }
                if (wasRight) X = AreaW - W;
                X = Clamp(X, 0, AreaW - W);
                Y = wasOnFloor ? Floor : Clamp(Y, 0, Floor);
            }
            if (IsFalling) { Fall(); return true; }
            if (IsJumping) { Jump(); return true; }

            string before = Pose();
            if (land > 0) land--;
            if (wave > 0) wave--;
            isBlinking = n % 95 < 4;
            if (n % 45 == 0) look = rnd.Next(-1, 2);

            // Cuando Claude trabaja, deja lo que esté haciendo y saca la compu.
            bool canWork = Doing == Act.None || Doing == Act.Bored || Doing == Act.Paddle || Doing == Act.Sleep;
            if (IsWorking && canWork && !IsHanging && wave == 0 && land == 0) Start(Act.Work, 0);

            if (Doing != Act.None) { Perform(); return true; }

            if (!IsQuiet && --talkIn <= 0 && Said == null)
            {
                string p; int tries = 0;
                do p = Phrases[rnd.Next(Phrases.Length)]; while (p == lastPhrase && ++tries < 5);
                lastPhrase = p; Say(p);
                talkIn = Ticks(300, 600);
            }
            if (prankIn > 0) prankIn--;
            if (!IsQuiet && !IsPinned && prankIn == 0 && cursor.HasValue && Said == null)
            {
                prankIn = Ticks(30 * 60, 60 * 60);
                Prank(cursor.Value, rnd.Next(2) == 0);
                return true;
            }
            if (walk != 0)
            {
                int dir = Math.Sign(walk); walk -= dir; look = dir;
                X = Clamp(X + dir * 1.5, 0, AreaW - W);
            }
            else if (!IsPinned && n % 60 == 0 && !HasBrick && wave == 0 && rnd.NextDouble() < 0.35)
                walk = (X < AreaW * 0.5 ? (X > AreaW * 0.2 ? -1 : rnd.Next(2) * 2 - 1) : (X < AreaW * 0.75 ? 1 : rnd.Next(2) * 2 - 1)) * rnd.Next(20, 50);

            if (--wait <= 0)
            {
                if (IsHanging) wait = Ticks(15, 30);
                else if (IsPinned || rnd.NextDouble() < 0.5) Start(Act.Bored, Ticks(4, 6));
                else { JumpAway(); return true; }
            }
            return isResized || walk != 0 || before != Pose();
        }

        void Perform()
        {
            a++; actLeft--;
            if (Doing == Act.Work)
            {
                lid = Math.Min(Lid, Math.Max(0, lid + (IsWorking ? 1 : -1)));
                if (lid == 0) { Stop(); wait = Ticks(9, 18); }
                return;
            }
            if (Doing == Act.Paddle && a % 18 == 0) { bounce++; bounceH = 10 + rnd.NextDouble() * 8; }
            if (Doing == Act.Heist)
            {
                // Se lleva el mouse a pasear a los saltitos.
                X = Clamp(heistX + Math.Sin(a * 0.075) * 170, 0, AreaW - W);
                Y = Clamp(heistY - Math.Abs(Math.Sin(a * 0.3)) * 22, 0, Floor);
                Cursor = new Point(X + 22 * P, Y + 2 * P);
            }
            if (actLeft > 0) return;
            Act done = Doing;
            Stop();
            wait = Ticks(9, 18);
            if (done == Act.Bored) { if (rnd.NextDouble() < 0.6) Start(Act.Paddle, 18 * rnd.Next(12, 22)); else Start(Act.Sleep, Ticks(20, 45)); }
            else if (done == Act.Knocked) { land = 4; isDusty = false; if (rnd.Next(2) == 0) Say(rnd.Next(2) == 0 ? "Auch." : "Eso dolió, eh."); }
            else if (done == Act.Cover) { JumpAway(); }
            else if (done == Act.Heist) { Say("¡Jaja! Tomá."); Drop(0); }
        }

        void Jump()
        {
            double k = ++t / (double)frames, lift = 45 + Math.Abs(toX - fromX) / 9;
            X = fromX + (toX - fromX) * k;
            Y = Math.Max(0, fromY + (toY - fromY) * k - lift * 4 * k * (1 - k));
            if (t < frames) return;
            X = toX; Y = toY; HasBrick = toBrick; IsJumping = false; land = 4; isDusty = false; wait = Ticks(9, 18);
            Act then = next; next = Act.None;
            if (then == Act.Cover) { Start(Act.Cover, Ticks(6, 8)); Say("Ups, ¿estabas leyendo?"); }
            if (then == Act.Heist) { Start(Act.Heist, 84); heistX = X; heistY = Y; Say("¡Es mío!"); }
        }

        void Fall()
        {
            vy = Math.Min(vy + 1.4, 34); vx *= 0.98; lean *= 0.85;
            double nx = X + vx; X = Clamp(nx, 0, AreaW - W);
            if (X != nx) vx *= -0.5;
            Y += vy;
            if (Y < Floor) return;
            bool isHard = vy > 9;
            Y = Floor; IsFalling = false; lean = leanV = 0; isDusty = isHard; land = isHard ? Land : 4; wait = Ticks(12, 25);
            if (isThrown && Floor - fallFrom > HardFall) { Start(Act.Knocked, Ticks(5, 8)); land = Land; }
        }

        // ---- Dibujo ----
        static readonly Brush Skin = Make("#D87756"), Light = Make("#E8977A"), Shade = Make("#BE664A"), Eye = Make("#1A0F0B"), White = Make("#FFFFFF"),
            Dust = Make("#9A958C"), Wood = Make("#8A5A3C"), Dark = Make("#5E3A26"), Paper = Make("#FFF4E6"), Ink = Make("#3B2417"), Red = Make("#C93A3A"), Star = Make("#F5C84B"), Bubble = Make("#CFE6F5"), Sea = Make("#3E6C8C"), Grey = Make("#8E9095"), Glow = Make("#BFE3F2");
        static Brush Make(string c) { var b = new SolidColorBrush((Color)ColorConverter.ConvertFromString(c)); b.Freeze(); return b; }

        DrawingContext dc;
        void Px(double x, double y, double w, double h, Brush b)
        {
            double l = Math.Round(x * P), u = Math.Round(y * P), r = Math.Round((x + w) * P), d = Math.Round((y + h) * P);
            if (r > l && d > u) dc.DrawRectangle(b, null, new Rect(l, u, r - l, d - u));
        }

        /// Cuerpo de esquinas redondeadas, con luz arriba y sombra abajo. `shift` corre cada fila.
        void Body(double top, double fat, double shift)
        {
            int[] inset = { 3, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2 };
            for (int r = 0; r < 12; r++)
            {
                double x = 4 - fat + inset[r] + shift * r, w = 16 + fat * 2 - inset[r] * 2;
                Px(x, top + r, w, 1, r == 0 ? Light : r > 9 ? Shade : Skin);
                if (r > 0 && r < 10) Px(x + w - 1, top + r, 1, 1, Shade);
                if (r > 0 && r < 4) Px(x, top + r, r == 1 ? 2 : 1, 1, Light);
            }
        }

        void Arm(double x, double y, bool isLeft)
        {
            Px(x + (isLeft ? 1 : 0), y, 3, 1, Light); Px(x, y + 1, 4, 2, Skin); Px(x + (isLeft ? 1 : 0), y + 3, 3, 1, Shade);
        }

        void Leg(double x, double y, double h) { Px(x, y, 2, h, Skin); if (h > 1) Px(x - 0.34, y + h - 1, 2.67, 1, Shade); }

        void Eyes(double x, double y, string face)
        {
            foreach (double e in new[] { x + 3, x + 12 })
            {
                if (face == "x") { Px(e - 0.5, y, 1, 1, Eye); Px(e + 1.5, y, 1, 1, Eye); Px(e + 0.5, y + 1, 1, 1, Eye); Px(e - 0.5, y + 2, 1, 1, Eye); Px(e + 1.5, y + 2, 1, 1, Eye); }
                else if (face == "feliz") { Px(e - 0.5, y + 1, 1, 1, Eye); Px(e + 0.5, y, 1, 1, Eye); Px(e + 1.5, y + 1, 1, 1, Eye); }
                else if (face == "cerrados") Px(e - 0.5, y + 2, 3, 0.67, Eye);
                else if (face == "aburrido") { Px(e - 0.5, y + 0.67, 3, 0.67, Shade); Px(e, y + 1.34, 2, 1.67, Eye); }
                else { Px(e, y, 2, 3, Eye); Px(e, y, 1, 1, White); }
            }
        }

        /// Dibuja en coordenadas propias: (0,0) es la esquina de arriba a la izquierda del bichito.
        public void Draw(DrawingContext context)
        {
            dc = context;
            if (Doing == Act.Knocked) { dc.PushTransform(new ScaleTransform(1, -1, 0, H / 2)); Lying(); dc.Pop(); Stars(); }
            else
            {
                bool isMirrored = isFlipped && (Doing == Act.Paddle || Doing == Act.Work);
                if (isMirrored) dc.PushTransform(new ScaleTransform(-1, 1, W / 2, 0));
                Figure();
                if (isMirrored) dc.Pop();
            }
            if (Doing == Act.Sleep) Snore();
            if (Said != null) Balloon();
            dc = null;
        }

        static readonly double[] Legs = { 5, 8.5, 13.5, 17 };

        void Lying()
        {
            // Patas para arriba: se dibuja dado vuelta, con las patas temblando.
            double sq = land > 0 ? Math.Max(0, Squash[land - 1]) * 0.5 : 0;
            Body(0, sq * 0.4, 0);
            Arm(-0.5, 0.5, true); Arm(20.5, 0.5, false);
            for (int i = 0; i < 4; i++) Leg(Legs[i] + ((i + a / 5) % 2 == 0 ? 0.34 : -0.34), 12, a / 5 % 7 == i ? 3 : 4 - sq * 0.5);
            Eyes(4, 4, "x"); Px(10.5, 9, 3, 1, Eye);
        }

        void Stars()
        {
            for (int i = 0; i < 3; i++)
            {
                double w = a * 0.12 + i * 2.094, x = 11 + Math.Cos(w) * 9, y = -4 + Math.Sin(w) * 1.8;
                Px(x, y - 1, 1, 3, Star); Px(x - 1, y, 3, 1, Star);
            }
        }

        void Figure()
        {
            if (IsHeld || IsFalling || IsHanging)
            {
                double flap = IsHanging ? 1.6 : IsFalling ? (n % 4 < 2 ? 0 : 2.4) : n % 16 < 8 ? 0 : 0.67, top = -1.6;
                Arm(0.4, top + flap, true); Arm(19.6, top + (IsFalling ? 2.4 - flap : flap), false);
                int beat = n / (IsFalling ? 2 : 8);
                for (int i = 0; i < 4; i++) Leg(Legs[i] + lean * 12 + ((i + beat) % 2 == 0 ? 0.67 : -0.67), 11.5, IsFalling ? 4 : 5);
                Body(0, 0, lean);
                Eyes(4 + lean * 4, 3, "");
                if (IsFalling) Px(11 + lean * 8, 7.5, 2, 2, Eye);
                return;
            }
            if (IsJumping || Doing == Act.Heist)
            {
                Arm(0, 1, true); Arm(20, Doing == Act.Heist ? 0 : 1, false);
                foreach (double l in Legs) Leg(l, 12, 2.4);
                Body(0, 0, 0);
                Eyes(4, 3, Doing == Act.Heist ? "feliz" : "");
                if (Doing == Act.Heist) { Px(10, 7, 4, 1, Eye); Px(10.5, 8, 3, 1, Red); }
                return;
            }
            if (Doing == Act.Work && lid == Lid) { Typing(); return; }
            if (Doing == Act.Sleep)
            {
                double breath = Math.Sin(a * 0.07) * 0.5 + 0.5;
                Px(3, 15, 18, 1, Shade);
                Body(3.6 - breath * 0.67, 0.6, 0);
                Arm(0.6, 10, true); Arm(19.4, 10, false);
                Eyes(4, 6, "cerrados"); Px(11.3, 11, 1.4, 1, Eye);
                return;
            }
            double sq = land == 0 ? 0 : isDusty ? Squash[land - 1] : 1.34, down = Math.Max(0, sq), fat = down * 0.4;
            bool isUp = wave > 0 && n % 12 < 6, isBored = Doing == Act.Bored, isPaddle = Doing == Act.Paddle;
            for (int i = 0; i < 4; i++)
            {
                double up = walk != 0 && (i + n / 4) % 2 == 0 ? 1.34 : isBored && i == 3 && a % 14 < 5 ? 1.34 : 0;
                Leg(Legs[i], 11.5 + sq, 4.5 - sq - up);
            }
            double sigh = isBored ? 0.67 : 0;
            Body(sq + sigh, fat, 0);
            Arm(-fat, 4 + sq + sigh * 2, true);
            if (isPaddle) Paddle(); else if (Doing == Act.Work) Laptop(); else Arm(20 + fat, isUp ? 0 : 4 + sq + sigh * 2, false);
            string face = isBored ? "aburrido" : wave > 0 || Doing == Act.Cover ? "feliz" : isBlinking ? "cerrados" : "";
            double lookY = isPaddle ? -0.67 : 0, lookX = isPaddle ? 1.34 : isBored ? (a / 40 % 2 == 0 ? 0.67 : -0.67) : look;
            Eyes(4 + lookX, 3 + sq + sigh + lookY, face);
            if (isBored) Px(9.5, 8.6 + sigh, 5, 0.8, Eye);
            else if (wave > 0 || Doing == Act.Cover) { Px(10, 7 + sq, 4, 1, Eye); Px(10.5, 8 + sq, 3, 1, Red); }
            else if (isPaddle) Px(11.5, 8, 2, 1, Eye);
            if (HasBrick) { Px(1, 16, 22, 1.34, Wood); Px(2, 17.34, 20, 1, Dark); }
            if (land > 0 && isDusty)
            {
                double k = 1 - land / (double)Land, size = 1.8 * (1 - k);
                foreach (int side in new[] { -1, 1 }) { Px(12 + side * (10 + 6 * k), 14.4 - k * 3.2, size, size, Dust); Px(12 + side * (10 + 3.6 * k), 14.4 - k * 6.4, size, size, Dust); }
            }
        }

        void Paddle()
        {
            // Jueguito: la pelota sube y baja, la paleta la empuja justo cuando llega.
            double k = a % 18 / 18.0, hit = k < 0.12 || k > 0.92 ? -1 : 0, y = 5 + hit;
            Arm(20, y + 0.5, false);
            Px(23.5, y + 1.5, 2, 1.34, Wood);
            Px(25.5, y + 1, 7, 1, Red); Px(25, y + 2, 8, 0.67, Dark);
            double ball = y - 1.4 - bounceH * 4 * k * (1 - k), bx = 28 + Math.Sin(bounce * 1.7) * (0.5 - Math.Abs(k - 0.5)) * 2;
            Px(bx + 0.34, ball, 1.34, 2, White); Px(bx, ball + 0.34, 2, 1.34, White);
        }

        void Laptop()
        {
            // La saca con la mano en alto y la va abriendo.
            double open = 7 * Math.Min(1, lid / (Lid * 0.6));
            Arm(20, -0.5, false);
            Px(21, -1.8, 6.5, 1, Grey); Px(26.5, -1.8 - open, 1, open, Grey); Px(25.8, -1.4 - open, 0.7, Math.Max(0, open - 1), Glow);
        }

        void Typing()
        {
            // De costado, con la compu en el piso.
            double tap = a % 8 < 4 ? 0 : 1;
            foreach (double l in new[] { 1.0, 5.6, 10.8, 14.6 }) { Px(l, 12, 2, 2, l < 2 ? Shade : Skin); Px(l - 1, 14, 2, 2, Shade); }
            int[] inset = { 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1 };
            for (int r = 0; r < 12; r++)
            {
                double x = inset[r], w = 17.5 - inset[r] * 2;
                Px(x, r, w, 1, r == 0 ? Light : r > 10 ? Shade : Skin);
                if (r > 0) Px(x, r, 4.4 - x, 1, Shade);
            }
            Px(17.5, 5.4, 3, 1, Light); Px(17.5, 6.4, 3.4, 2.4, Skin); Px(17.5, 8.8, 3, 0.8, Shade);
            foreach (double e in new[] { 6.6, 14.2 })
            {
                if (isBlinking) Px(e - 0.5, 5, 3, 0.67, Eye);
                else { Px(e, 3, 2, 3, Eye); Px(e + 1, 3, 1, 1, White); }
            }
            Px(10, 8, 2.4, 0.8, Eye);
            Px(18.6, 15, 7, 1, Grey);
            for (int i = 0; i < 8; i++) { Px(24.6 + i * 0.67, 14.2 - i * 0.9, 1.2, 1, Grey); if (i > 0) Px(23.9 + i * 0.67, 14.2 - i * 0.9, 0.8, 1, Glow); }
            Px(17.6, 11 + tap, 4, 1, Skin); Px(17.6, 12 + tap, 4.4, 2, Shade);
        }

        void Snore()
        {
            for (int i = 0; i < 3; i++)
            {
                double k = (a + i * 25) % 75 / 75.0, size = 7 + k * 9;
                if (a < i * 25) continue;
                double x = (17 + k * 7 + Math.Sin(k * 9 + i) * 1.2) * P, y = (3 - k * 15) * P, s = size / 7;
                dc.PushOpacity(k > 0.8 ? (1 - k) * 5 : 1);
                dc.DrawEllipse(Bubble, null, new Point(x, y), size * 0.85, size * 0.85);
                // La z, hecha a píxeles.
                double l = x - 2.5 * s, u = y - 2.5 * s;
                dc.DrawRectangle(Sea, null, new Rect(l, u, 5 * s, s)); dc.DrawRectangle(Sea, null, new Rect(l, u + 4 * s, 5 * s, s));
                for (int j = 0; j < 3; j++) dc.DrawRectangle(Sea, null, new Rect(l + (3 - j) * s, u + (1 + j) * s, s, s));
                dc.Pop();
            }
        }

        void Balloon()
        {
            var text = new FormattedText(Said, System.Globalization.CultureInfo.CurrentCulture, FlowDirection.LeftToRight, new Typeface(new FontFamily("Consolas"), FontStyles.Normal, FontWeights.Bold, FontStretches.Normal), 13, Ink, 1.0) { MaxTextWidth = 190 };
            double w = Math.Ceiling(text.Width) + 18, h = Math.Ceiling(text.Height) + 10;
            // Arriba de la cabeza y sin salirse; pegado al techo, va al costado.
            bool isAbove = Y > h + 14;
            double left = isAbove ? Clamp(X + W / 2 - w / 2, 4, Math.Max(4, AreaW - w - 4)) - X : X + W + w + 12 < AreaW ? W + 10 : -w - 10;
            double top = isAbove ? -h - 12 : 2;
            dc.DrawRectangle(Paper, null, new Rect(left + 3, top, w - 6, h)); dc.DrawRectangle(Paper, null, new Rect(left, top + 3, w, h - 6));
            if (isAbove) { dc.DrawRectangle(Paper, null, new Rect(W / 2 - 6, top + h, 9, 3)); dc.DrawRectangle(Paper, null, new Rect(W / 2 - 3, top + h + 3, 3, 3)); }
            dc.DrawText(text, new Point(left + 9, top + 5));
        }
    }
}
