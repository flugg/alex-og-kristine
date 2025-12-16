import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import Link from "next/link";
import { LogoutButton } from "@/components/logout-button";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>
            {session?.user ? `Velkommen, ${session.user.name}` : "Velkommen til bryllupet"}
          </CardTitle>
          <CardDescription>
            {session?.user
              ? "Du er nå innlogget og kan svare på invitasjonen."
              : "Logg inn for å se mer innhold og RSVP."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {session?.user ? (
            <>
              <p className="text-sm text-muted-foreground">
                Takk for at du registrerte deg! Vi ser frem til å feire med deg.
              </p>
              <div className="flex flex-col gap-2">
                <Link href="/rsvp">
                  <Button className="w-full">RSVP til bryllupet</Button>
                </Link>
                <LogoutButton />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Har du mottatt en invitasjon? Klikk på lenken i e-posten for å registrere deg.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
