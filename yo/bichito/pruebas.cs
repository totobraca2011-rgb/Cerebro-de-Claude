// Pruebas de los movimientos, sin abrir ventanas, y una lámina con todas las poses.
using System;
using System.Collections.Generic;
using System.IO;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;

namespace Bichito
{
    public static class Tests
    {
        const double AW = 1200, AH = 900;
        static readonly List<string> bad = new List<string>();
        static void Check(bool ok, string what) { Console.WriteLine((ok ? "bien  " : "MAL   ") + what); if (!ok) bad.Add(what); }
        static Pet Fresh(int seed) { var p = new Pet(seed); p.Step(AW, AH, null); return p; }
        static void Go(Pet p, int k) { for (int i = 0; i < k; i++) p.Step(AW, AH, null); }
        static void Until(Pet p, Func<bool> ok) { for (int i = 0; i < 200000 && !ok(); i++) p.Step(AW, AH, null); }
        static void Hold(Pet p, double x, double y, int k)
        {
            double sx = p.X + Pet.W / 2, sy = p.Y + Pet.P;
            for (int i = 1; i <= k; i++) { p.Drag(sx + (x - sx) * i / k, sy + (y - sy) * i / k); p.Step(AW, AH, null); }
            for (int i = 0; i < 120; i++) { p.Drag(x, y); p.Step(AW, AH, null); }
        }
        static Pet Dropped(double y) { var p = Fresh(1); p.Grab(p.X + 30, p.Y + 20); Hold(p, 600, y, 15); p.Release(); while (p.IsFalling) p.Step(AW, AH, null); return p; }

        public static int Run(string png)
        {
            // Cinco días de ocho horas, con el mouse siempre a mano.
            bool isInside = true, isMiddle = false; int talks = 0, heists = 0, covers = 0, paddles = 0, sleeps = 0; double hours = 0;
            for (int seed = 0; seed < 5; seed++)
            {
                var p = new Pet(seed); Act was = Act.None; string said = null; double lx = 0, ly = 0;
                for (int i = 0; i < 8 * 3600 * 25; i++)
                {
                    p.Step(AW, AH, new Point(600, 450));
                    if (p.X < 0 || p.Y < 0 || p.X > AW - Pet.W || p.Y > AH - Pet.H) isInside = false;
                    if (p.Doing != was) { if (p.Doing == Act.Heist) heists++; if (p.Doing == Act.Cover) covers++; if (p.Doing == Act.Paddle) paddles++; if (p.Doing == Act.Sleep) sleeps++; }
                    if (p.Said != said && Array.IndexOf(p.Phrases, p.Said) >= 0) talks++;
                    if (p.X == lx && p.Y == ly && p.Doing == Act.None && !p.IsFalling && !p.IsJumping && p.X > AW * 0.3 && p.X < AW * 0.62 && p.Y < AH - Pet.H) isMiddle = true;
                    was = p.Doing; said = p.Said; lx = p.X; ly = p.Y;
                }
                hours += 8;
            }
            Check(isInside, "nunca se sale de la ventana de Claude");
            Check(!isMiddle, "salvo en una broma, no descansa sobre el medio del chat");
            Check(paddles > 0 && sleeps > 0, string.Format("se aburre y juega o duerme ({0:0} jueguitos y {1:0} siestas por hora)", paddles / hours, sleeps / hours));
            Check(talks / hours > 3 && talks / hours < 13, string.Format("habla de a ratos ({0:0.0} por hora)", talks / hours));
            Check(heists > 0 && covers > 0 && (heists + covers) / hours < 2.1, string.Format("bromas muy de vez en cuando ({0:0.0} por hora)", (heists + covers) / hours));

            var quiet = Fresh(3); quiet.IsQuiet = true; bool isLoud = false;
            for (int i = 0; i < 3 * 3600 * 25; i++) { quiet.Step(AW, AH, new Point(600, 450)); if (quiet.Said != null || quiet.Doing == Act.Heist || quiet.Doing == Act.Cover) isLoud = true; }
            Check(!isLoud, "en modo tranquilo no habla ni molesta");

            var high = Dropped(100);
            Check(high.Doing == Act.Knocked, "tirado de muy arriba queda tirado en el piso");
            double kx = high.X; int down = 0; while (high.Doing == Act.Knocked) { high.Step(AW, AH, null); down++; }
            Check(down * 0.04 >= 4.5 && down * 0.04 <= 8.5 && high.X == kx, string.Format("se levanta solo ({0:0.0} segundos)", down * 0.04));
            Check(Dropped(700).Doing != Act.Knocked, "de poca altura cae parado");

            var hang = Fresh(1); hang.Grab(hang.X, hang.Y); Hold(hang, 500, 0, 20); hang.Release(); Go(hang, 25000);
            Check(hang.IsHanging && hang.Y == 0 && hang.Doing == Act.None, "soltado arriba de todo queda colgado");
            var side = Fresh(1); side.Grab(side.X, side.Y); Hold(side, 0, 400, 20); side.Release(); double sy = side.Y; Go(side, 25000);
            Check(side.HasBrick && side.X == 0 && side.Y == sy, "soltado contra el costado se queda ahí");
            side.Step(900, 300, null); Check(side.Y <= 300 - Pet.H, "si achicás la ventana sigue adentro");

            var thief = Fresh(2); thief.Prank(new Point(600, 450), true); Until(thief, () => thief.Cursor.HasValue);
            Check(Math.Abs(thief.Cursor.Value.X - 600) < 20 && Math.Abs(thief.Cursor.Value.Y - 450) < 30, "agarra el mouse justo donde está");
            int held = 0; double jump = 0; Point last = thief.Cursor.Value;
            while (thief.Cursor.HasValue) { last = thief.Cursor.Value; thief.Step(AW, AH, null); held++; if (thief.Cursor.HasValue) jump = Math.Max(jump, (thief.Cursor.Value - last).Length); }
            Check(held * 0.04 < 4 && jump < 25, string.Format("lo devuelve solo ({0:0.0} segundos)", held * 0.04));
            var caught = Fresh(2); caught.Prank(new Point(600, 450), true); Until(caught, () => caught.Cursor.HasValue); caught.LetCursorGo(); caught.Step(AW, AH, null);
            Check(!caught.Cursor.HasValue && caught.IsFalling, "si tironeás, lo suelta en el acto");

            var job = Fresh(4); job.IsQuiet = true; Until(job, () => job.Doing == Act.Sleep); job.IsWorking = true; Go(job, 10);
            Check(job.Doing == Act.Work, "si está durmiendo y Claude trabaja, se despierta y saca la compu");
            double jx = job.X, jy = job.Y; Go(job, 20000);
            Check(job.Doing == Act.Work && job.X == jx && job.Y == jy, "mientras Claude trabaja se queda tecleando");
            job.IsWorking = false; Go(job, 40); Check(job.Doing != Act.Work, "al terminar guarda la compu");
            var tossed = Fresh(1); tossed.IsWorking = true; Go(tossed, 60); tossed.Grab(tossed.X + 30, tossed.Y + 20); Hold(tossed, 600, 100, 15);
            Check(tossed.Doing == Act.None, "trabajando también se puede agarrar");
            tossed.Release(); while (tossed.IsFalling) tossed.Step(AW, AH, null); bool wasOut = tossed.Doing == Act.Knocked; Go(tossed, 260);
            Check(wasOut && tossed.Doing == Act.Work, "tras el golpe se levanta y sigue trabajando");

            Sheet(png);
            Console.WriteLine(bad.Count == 0 ? "TODO BIEN" : "FALLARON " + bad.Count);
            return bad.Count;
        }

        static void Sheet(string png)
        {
            var shots = new List<KeyValuePair<string, DrawingGroup>>();
            Action<string, Pet> snap = (name, p) => { var g = new DrawingGroup(); using (var c = g.Open()) p.Draw(c); shots.Add(new KeyValuePair<string, DrawingGroup>(name, g)); };
            snap("Parado", Fresh(1));
            var hi = Fresh(1); hi.Greet(); Go(hi, 14); snap("Saludo", hi);
            var h = Fresh(1); h.Grab(h.X + 30, h.Y + 20); Hold(h, 600, 100, 15); snap("Colgando", h);
            for (int i = 1; i <= 5; i++) { h.Drag(600 - i * 40, 100); h.Step(AW, AH, null); } snap("Balanceo", h);
            h.Release(); Go(h, 6); snap("Cayendo", h); while (h.IsFalling) h.Step(AW, AH, null); Go(h, 40); snap("Tirado", h);
            foreach (Act act in new[] { Act.Bored, Act.Paddle, Act.Sleep })
                for (int seed = 0; seed < 60; seed++)
                {
                    var p = Fresh(seed); p.IsQuiet = true; Until(p, () => p.Doing == act); Go(p, act == Act.Sleep ? 90 : act == Act.Paddle ? 24 : 20);
                    if (p.Doing == act && !p.HasBrick) { snap(act == Act.Bored ? "Aburrido" : act == Act.Paddle ? "Jueguitos" : "Siesta", p); break; }
                }
            var l1 = Fresh(1); l1.X = 500; l1.IsWorking = true; Go(l1, 14); snap("Saca la compu", l1); Go(l1, 40); snap("Tecleando", l1);
            var l2 = Fresh(1); l2.IsWorking = true; Go(l2, 54); snap("Tecleando (borde derecho)", l2);
            var t = Fresh(2); t.Prank(new Point(600, 450), true); Until(t, () => t.Doing == Act.Heist); Go(t, 20); snap("Roba el mouse", t);
            var c2 = Fresh(2); c2.Prank(new Point(600, 450), false); Until(c2, () => c2.Doing == Act.Cover); Go(c2, 10); snap("Tapa algo", c2);
            var s = Fresh(5); s.Say("Dicen que los de chocolate blanco van más rápido."); s.Step(AW, AH, null); snap("Habla", s);
            const int cols = 4, cw = 330, ch = 210; int rows = (shots.Count + cols - 1) / cols;
            var v = new DrawingVisual(); RenderOptions.SetEdgeMode(v, EdgeMode.Aliased);
            using (var dc = v.RenderOpen())
            {
                dc.DrawRectangle(new SolidColorBrush(Color.FromRgb(0x26, 0x26, 0x24)), null, new Rect(0, 0, cols * cw, rows * ch));
                for (int i = 0; i < shots.Count; i++)
                {
                    double x = i % cols * cw, y = i / cols * ch;
                    dc.DrawText(new FormattedText(shots[i].Key, System.Globalization.CultureInfo.CurrentCulture, FlowDirection.LeftToRight, new Typeface("Segoe UI"), 14, Brushes.LightGray, 1.0), new Point(x + 8, y + 6));
                    dc.PushTransform(new TranslateTransform(x + 150, y + 125)); dc.DrawDrawing(shots[i].Value); dc.Pop();
                }
            }
            var bmp = new RenderTargetBitmap(cols * cw, rows * ch, 96, 96, PixelFormats.Pbgra32); bmp.Render(v);
            var enc = new PngBitmapEncoder(); enc.Frames.Add(BitmapFrame.Create(bmp));
            using (var o = File.Create(png)) enc.Save(o);
        }
    }
}
