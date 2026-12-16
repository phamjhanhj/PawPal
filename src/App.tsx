import { useState } from 'react';
import {
  Droplets,
  Eye,
  Heart,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { PawPalLogo } from '@/components/PawPalLogo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const BONG_GREETINGS = [
  'Gâu! Chào bạn nhé, hôm nay mình cùng làm việc thật tập trung nha!',
  'Bông đây! Nhớ uống một ngụm nước nhỏ cho tỉnh táo nhé.',
  'Rất vui được gặp bạn! Bông sẽ luôn ở góc nhỏ bên bạn.',
] as const;

const HIGHLIGHTS = [
  { icon: Droplets, label: 'Uống nước' },
  { icon: Eye, label: 'Nghỉ mắt' },
  { icon: MessageSquareHeart, label: 'Chat AI' },
] as const;

export default function App() {
  const [greetCount, setGreetCount] = useState(0);

  const currentGreeting =
    greetCount === 0
      ? 'Xin chào! Bông sẽ sớm ở bên bạn.'
      : BONG_GREETINGS[(greetCount - 1) % BONG_GREETINGS.length];

  function handleGreet() {
    setGreetCount((count) => count + 1);
  }

  return (
    <main className="w-[340px] bg-background text-foreground">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <PawPalLogo size={32} className="drop-shadow-xs" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none tracking-tight">
              PawPal
            </span>
            <span className="mt-1 text-[11px] leading-none text-muted-foreground">
              Bạn đồng hành AI
            </span>
          </div>
        </div>

        <Badge variant="secondary" className="gap-1.5 px-2.5 text-[11px] font-medium">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Sẵn sàng
        </Badge>
      </header>

      <Separator />

      {/* Main content */}
      <section className="space-y-3 p-4">
        <Card size="sm" className="bg-muted/35 ring-border/80">
          <CardHeader className="justify-items-center text-center pt-1 pb-0">
            <div className="relative mb-1.5 flex items-center justify-center">
              <div
                className="absolute inset-0 scale-125 rounded-full bg-orange-400/15 blur-md"
                aria-hidden="true"
              />
              <PawPalLogo
                size={56}
                className={
                  greetCount > 0
                    ? 'relative transition-transform duration-300 scale-105 drop-shadow-sm'
                    : 'relative transition-transform duration-300 drop-shadow-sm'
                }
              />
            </div>

            <CardTitle className="text-[15px] font-semibold tracking-tight">
              {greetCount === 0 ? 'Xin chào! Mình là Bông' : 'Bông vẫy đuôi chào bạn!'}
            </CardTitle>
            <CardDescription
              key={greetCount}
              className={
                greetCount > 0
                  ? 'mt-0.5 min-h-9 text-xs leading-relaxed text-muted-foreground animate-in fade-in-0 duration-200'
                  : 'mt-0.5 min-h-9 text-xs leading-relaxed text-muted-foreground'
              }
            >
              {currentGreeting}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-1">
            <div className="grid grid-cols-3 gap-2">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border/70 bg-background/85 px-2 py-2 text-center"
                >
                  <Icon className="size-3.5 text-orange-500" aria-hidden="true" />
                  <span className="text-[11px] font-medium text-foreground/85">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <Separator />

      {/* Footer CTA */}
      <footer className="space-y-2.5 bg-muted/20 px-4 py-3.5">
        <Button className="h-9 w-full gap-2 font-medium" onClick={handleGreet}>
          {greetCount === 0 ? (
            <Sparkles className="size-4" />
          ) : (
            <Heart className="size-4 text-orange-400 fill-orange-400" />
          )}
          {greetCount === 0 ? 'Chào Bông' : 'Chào Bông lần nữa'}
        </Button>

        <div className="flex items-center justify-between px-0.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Extension đã sẵn sàng
          </span>
          <span>
            {greetCount > 0 ? `Đã chào ${greetCount} lần` : 'v0.1.0'}
          </span>
        </div>
      </footer>
    </main>
  );
}
