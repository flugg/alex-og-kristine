'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Mail, XCircle } from 'lucide-react';

type Invitation = {
  id: string;
  name: string;
  email: string;
  token: string;
  used: boolean;
  usedAt: string | null;
  expiresAt: string;
  createdAt: string;
};

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [invitationToRevoke, setInvitationToRevoke] = useState<string | null>(null);

  useEffect(() => {
    fetchInvitations();
  }, []);

  async function fetchInvitations() {
    try {
      const response = await fetch('/api/invitations/list');
      const data = await response.json();
      setInvitations(data.invitations || []);
    } catch (err) {
      console.error('Kunne ikke hente invitasjoner:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendInvitation(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSending(true);

    try {
      const response = await fetch('/api/invitations/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Kunne ikke sende invitasjon');
      }

      setName('');
      setEmail('');
      setDialogOpen(false);
      fetchInvitations();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  function openRevokeDialog(id: string) {
    setInvitationToRevoke(id);
    setRevokeDialogOpen(true);
  }

  async function handleRevokeInvitation() {
    if (!invitationToRevoke) return;

    try {
      const response = await fetch(`/api/invitations/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: invitationToRevoke }),
      });

      if (!response.ok) {
        throw new Error('Kunne ikke slette invitasjonen');
      }

      fetchInvitations();
      setRevokeDialogOpen(false);
      setInvitationToRevoke(null);
    } catch (err) {
      console.error('Kunne ikke slette invitasjonen:', err);
      alert('Kunne ikke slette invitasjonen');
    }
  }

  async function handleResendInvitation(invitation: Invitation) {
    try {
      const response = await fetch(`/api/invitations/resend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: invitation.id }),
      });

      if (!response.ok) {
        throw new Error('Kunne ikke sende invitasjonen på nytt');
      }

      alert('Invitasjonen er sendt på nytt');
    } catch (err) {
      console.error('Kunne ikke sende invitasjonen på nytt:', err);
      alert('Kunne ikke sende invitasjonen på nytt');
    }
  }

  if (loading) {
    return <div>Laster...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invitasjoner</h1>
          <p className="text-muted-foreground">Administrer bryllupsinvitasjoner og spor svar</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>Send invitasjon</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send ny invitasjon</DialogTitle>
              <DialogDescription>
                Send en bryllupsinvitasjon til en gjests e-postadresse
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSendInvitation}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Gjestenavn</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Navn"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Gjeste-epost</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="guest@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
              </div>
              <DialogFooter>
                <Button type="submit" disabled={sending}>
                  {sending ? 'Sender...' : 'Send invitasjon'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alle invitasjoner</CardTitle>
          <CardDescription>{invitations.length} invitasjon(er) sendt</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Navn</TableHead>
                <TableHead>E-post</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sendt dato</TableHead>
                <TableHead>Brukt dato</TableHead>
                <TableHead>Utløper</TableHead>
                <TableHead className="w-25"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invitations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No invitations sent yet
                  </TableCell>
                </TableRow>
              ) : (
                invitations.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell className="font-medium">{invitation.name}</TableCell>
                    <TableCell>{invitation.email}</TableCell>
                    <TableCell>
                      {invitation.used ? (
                        <Badge variant="secondary">Registrert</Badge>
                      ) : new Date(invitation.expiresAt) < new Date() ? (
                        <Badge variant="destructive">Utløpt</Badge>
                      ) : (
                        <Badge>Venter</Badge>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(invitation.createdAt)}</TableCell>
                    <TableCell>{invitation.usedAt ? formatDate(invitation.usedAt) : '-'}</TableCell>
                    <TableCell>{formatDate(invitation.expiresAt)}</TableCell>
                    <TableCell className="text-right">
                      {!invitation.used && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleResendInvitation(invitation)}>
                              <Mail className="mr-2 h-4 w-4" />
                              Send e-post på nytt
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => openRevokeDialog(invitation.id)}
                              className="text-destructive"
                            >
                              <XCircle className="mr-2 h-4 w-4 text-destructive" />
                              Tilbakekall invitasjon
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tilbakekall invitasjon?</AlertDialogTitle>
            <AlertDialogDescription>
              Dette vil permanent slette denne invitasjonen. Gjesten vil ikke lenger kunne
              registrere seg ved å bruke denne invitasjonslenken.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevokeInvitation}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Tilbakekall
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
