import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { RiGithubLine } from "@remixicon/react";
import { AppSidebar, type NavSection } from "@/components/site/app-sidebar";
import { PatternSearch } from "@/components/site/pattern-search";
import { ThemeProvider } from "@/components/site/theme-provider";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { patternsBySection } from "@/content/patterns";
import { site } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
};

const nav: NavSection[] = patternsBySection.map((section) => ({
  id: section.id,
  name: section.name,
  items: section.patterns.map(({ id, name }) => ({ id, name })),
}));

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <SidebarProvider>
              <AppSidebar sections={nav} />
              <SidebarInset>
                <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
                  <SidebarTrigger aria-label="Toggle navigation" />
                  <div className="ml-auto flex items-center gap-1">
                    <PatternSearch sections={nav} />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      nativeButton={false}
                      render={
                        <a href={site.repo} aria-label="Source on GitHub" />
                      }
                    >
                      <RiGithubLine />
                    </Button>
                    <ThemeToggle />
                  </div>
                </header>
                <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-8">
                  {children}
                </div>
              </SidebarInset>
            </SidebarProvider>
          </TooltipProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
