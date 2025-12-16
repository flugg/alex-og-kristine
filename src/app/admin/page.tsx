import { db } from "@/lib/database/db";
import { guestList } from "@/lib/database/schemas";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Users, Mail, CheckCircle, Calendar } from "lucide-react";

export default async function AdminDashboard() {
  const guests = await db.select().from(guestList);

  const stats = {
    total: guests.length,
    willInvite: guests.filter(g => g.status === 'will_invite').length,
    notInvited: guests.filter(g => g.status === 'will_invite' && !g.invitationSentAt && !g.userId).length,
    invited: guests.filter(g => g.invitationSentAt).length,
    registered: guests.filter(g => g.userId).length,
    rsvpYes: guests.filter(g => g.rsvpStatus === 'yes').length,
    rsvpNo: guests.filter(g => g.rsvpStatus === 'no').length,
    rsvpMaybe: guests.filter(g => g.rsvpStatus === 'maybe').length,
    pendingRsvp: guests.filter(g => g.userId && !g.rsvpStatus).length,
  };

  const conversionRates = {
    invited: stats.willInvite > 0 ? Math.round((stats.invited / stats.willInvite) * 100) : 0,
    registered: stats.invited > 0 ? Math.round((stats.registered / stats.invited) * 100) : 0,
    rsvpd: stats.registered > 0 ? Math.round(((stats.rsvpYes + stats.rsvpNo + stats.rsvpMaybe) / stats.registered) * 100) : 0,
    attending: stats.rsvpYes + stats.rsvpNo + stats.rsvpMaybe > 0 ? Math.round((stats.rsvpYes / (stats.rsvpYes + stats.rsvpNo + stats.rsvpMaybe)) * 100) : 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Oversikt</h1>
        <p className="text-muted-foreground">
          Full oversikt over bryllupsinvitasjoner og RSVP-status
        </p>
      </div>

      {/* Conversion Funnel */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Invitasjonstrakt</h2>
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Users className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardTitle className="text-2xl font-bold">{stats.willInvite}</CardTitle>
              <CardDescription>Skal invitere</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Planlagt</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Mail className="h-4 w-4 text-blue-600" />
                <span className="text-xs text-muted-foreground">{conversionRates.invited}%</span>
              </div>
              <CardTitle className="text-2xl font-bold text-blue-600">{stats.invited}</CardTitle>
              <CardDescription>Invitert</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stats.notInvited} gjenstår</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CheckCircle className="h-4 w-4 text-purple-600" />
                <span className="text-xs text-muted-foreground">{conversionRates.registered}%</span>
              </div>
              <CardTitle className="text-2xl font-bold text-purple-600">{stats.registered}</CardTitle>
              <CardDescription>Registrert</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stats.invited - stats.registered} venter</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Calendar className="h-4 w-4 text-orange-600" />
                <span className="text-xs text-muted-foreground">{conversionRates.rsvpd}%</span>
              </div>
              <CardTitle className="text-2xl font-bold text-orange-600">
                {stats.rsvpYes + stats.rsvpNo + stats.rsvpMaybe}
              </CardTitle>
              <CardDescription>RSVP mottatt</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stats.pendingRsvp} venter</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-xs text-muted-foreground">{conversionRates.attending}%</span>
              </div>
              <CardTitle className="text-2xl font-bold text-green-600">{stats.rsvpYes}</CardTitle>
              <CardDescription>Deltar</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stats.rsvpNo} kan ikke</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Totalt på gjestelisten</CardTitle>
            <CardDescription>Alle planlagte gjester</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats.total}</div>
            <p className="text-sm text-muted-foreground mt-2">
              {stats.willInvite} skal inviteres
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ventende invitasjoner</CardTitle>
            <CardDescription>Klar til å sende</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-orange-600">{stats.notInvited}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Merket "skal invitere"
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bekreftet deltakelse</CardTitle>
            <CardDescription>RSVP Ja</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-600">{stats.rsvpYes}</div>
            <p className="text-sm text-muted-foreground mt-2">
              {stats.rsvpNo} nei, {stats.rsvpMaybe} kanskje
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Hurtighandlinger</CardTitle>
          <CardDescription>Administrer bryllupsgjestene dine</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors">
            <div>
              <p className="font-medium">Send invitasjoner</p>
              <p className="text-sm text-muted-foreground">
                {stats.notInvited} gjester venter på invitasjon
              </p>
            </div>
            <Link href="/admin/gjesteliste">
              <Button variant="outline" size="sm">
                Gå til gjesteliste
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors">
            <div>
              <p className="font-medium">Se RSVP-svar</p>
              <p className="text-sm text-muted-foreground">
                {stats.rsvpYes + stats.rsvpNo + stats.rsvpMaybe} svar mottatt
              </p>
            </div>
            <Link href="/admin/gjesteliste">
              <Button variant="outline" size="sm">
                Se alle svar
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors">
            <div>
              <p className="font-medium">Administrer brukere</p>
              <p className="text-sm text-muted-foreground">
                {stats.registered} registrerte medlemmer
              </p>
            </div>
            <Link href="/admin/members">
              <Button variant="outline" size="sm">
                Se medlemmer
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
