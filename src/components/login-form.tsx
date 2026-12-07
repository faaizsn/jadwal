"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authenticate } from "@/app/login/actions";
import { idleState } from "@/lib/action-state";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [state, formAction, pending] = useActionState(authenticate, idleState);
  const errors = state.status === "error" ? state.fieldErrors ?? {} : {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label="Pilih mode">
        {(["signin", "signup"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => setMode(value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              mode === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {value === "signin" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="next" value={next} />

        {mode === "signup" ? (
          <div className="space-y-1.5">
            <Label htmlFor="full_name">Nama lengkap</Label>
            <Input id="full_name" name="full_name" autoComplete="name" maxLength={120} />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={!!errors.email}
          />
          {errors.email?.[0] ? <p className="text-xs text-destructive">{errors.email[0]}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Kata sandi</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
            minLength={8}
            aria-invalid={!!errors.password}
          />
          <p className="text-xs text-muted-foreground">Minimal 8 karakter.</p>
          {errors.password?.[0] ? <p className="text-xs text-destructive">{errors.password[0]}</p> : null}
        </div>

        {state.status === "error" ? (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}
        {state.status === "success" ? (
          <Alert variant="success">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}

        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {pending ? "Memproses..." : mode === "signin" ? "Masuk" : "Buat akun"}
        </Button>
      </form>
    </div>
  );
}
