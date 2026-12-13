"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/auth-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterCompletePage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    async function completeRegistration() {
      try {
        const { data: session } = await authClient.getSession();

        if (!session?.user) {
          setError("Ingen aktiv økt funnet. Vennligst prøv igjen.");
          setProcessing(false);
          return;
        }

        const token = sessionStorage.getItem("invitation_token");

        if (!token) {
          setError("Ingen invitasjonstoken funnet. Vennligst prøv igjen.");
          setProcessing(false);
          return;
        }

        const response = await fetch("/api/invitations/mark-used", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Kunne ikke fullføre registrering");
        }

        sessionStorage.removeItem("invitation_token");

        router.push("/");
      } catch (err: any) {
        setError(err.message || "En feil oppstod");
        setProcessing(false);
      }
    }

    completeRegistration();
  }, [router]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Registreringsfeil</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{error}</p>
            <p className="text-sm text-muted-foreground mt-4">
              Vennligst kontakt brudeparet hvis du fortsatt opplever problemer.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            {processing ? "Fullfører registreringen din..." : "Registrering fullført!"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
