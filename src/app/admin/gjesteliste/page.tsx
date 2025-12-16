'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { Checkbox } from '@/components/ui/checkbox';
import { MoreHorizontal, Plus, Edit, Trash2, Mail, Send, Check, X, Clock, Users } from 'lucide-react';

type Guest = {
  id: string;
  name: string;
  email: string | null;
  status: string;
  category: string;
  side: string;
  notes: string | null;
  plusOne: boolean;
  invitationToken: string | null;
  invitationSentAt: string | null;
  invitationExpiresAt: string | null;
  userId: string | null;
  registeredAt: string | null;
  rsvpStatus: string | null;
  rsvpAt: string | null;
  dietaryRestrictions: string | null;
  plusOneName: string | null;
  createdAt: string;
};

type FilterType = 'all' | 'not_invited' | 'invited_pending' | 'registered_pending' | 'rsvp_yes' | 'rsvp_no' | 'rsvp_maybe';

export default function GuestListPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [guestToDelete, setGuestToDelete] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sendingBulk, setSendingBulk] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('maybe');
  const [category, setCategory] = useState('friends');
  const [side, setSide] = useState('both');
  const [notes, setNotes] = useState('');
  const [plusOne, setPlusOne] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchGuests();
  }, []);

  async function fetchGuests() {
    try {
      const response = await fetch('/api/guest-list');
      const data = await response.json();
      setGuests(data.guests || []);
    } catch (err) {
      console.error('Kunne ikke hente gjester:', err);
    } finally {
      setLoading(false);
    }
  }

  function openAddDialog() {
    resetForm();
    setEditingGuest(null);
    setDialogOpen(true);
  }

  function openEditDialog(guest: Guest) {
    setName(guest.name);
    setEmail(guest.email || '');
    setStatus(guest.status);
    setCategory(guest.category);
    setSide(guest.side);
    setNotes(guest.notes || '');
    setPlusOne(guest.plusOne);
    setEditingGuest(guest);
    setDialogOpen(true);
  }

  function resetForm() {
    setName('');
    setEmail('');
    setStatus('maybe');
    setCategory('friends');
    setSide('both');
    setNotes('');
    setPlusOne(false);
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const guestData = {
        name,
        email: email || null,
        status,
        category,
        side,
        notes: notes || null,
        plusOne,
      };

      if (editingGuest) {
        const response = await fetch('/api/guest-list', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingGuest.id, ...guestData }),
        });

        if (!response.ok) throw new Error('Kunne ikke oppdatere gjest');
      } else {
        const response = await fetch('/api/guest-list', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(guestData),
        });

        if (!response.ok) throw new Error('Kunne ikke legge til gjest');
      }

      setDialogOpen(false);
      resetForm();
      fetchGuests();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!guestToDelete) return;

    try {
      const response = await fetch(`/api/guest-list?id=${guestToDelete}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Kunne ikke slette gjest');

      fetchGuests();
      setDeleteDialogOpen(false);
      setGuestToDelete(null);
    } catch (err) {
      console.error('Kunne ikke slette gjest:', err);
      alert('Kunne ikke slette gjest');
    }
  }

  async function handleSendInvitation(guestId: string) {
    try {
      const response = await fetch('/api/guest-list/send-invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }

      alert('Invitasjon sendt!');
      fetchGuests();
    } catch (err: any) {
      alert(err.message || 'Kunne ikke sende invitasjon');
    }
  }

  async function handleBulkSend() {
    if (!confirm('Send invitasjoner til alle merket "skal invitere" som ikke har blitt invitert?')) {
      return;
    }

    setSendingBulk(true);
    try {
      const response = await fetch('/api/guest-list/send-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      alert(`Sendt: ${data.results.sent}, Hoppet over: ${data.results.skipped}${data.results.errors.length > 0 ? `, Feil: ${data.results.errors.length}` : ''}`);
      fetchGuests();
    } catch (err: any) {
      alert(err.message || 'Kunne ikke sende invitasjoner');
    } finally {
      setSendingBulk(false);
    }
  }

  const filteredGuests = guests.filter(g => {
    switch (filterType) {
      case 'not_invited':
        return g.status === 'will_invite' && !g.invitationSentAt && !g.userId;
      case 'invited_pending':
        return g.invitationSentAt && !g.userId;
      case 'registered_pending':
        return g.userId && !g.rsvpStatus;
      case 'rsvp_yes':
        return g.rsvpStatus === 'yes';
      case 'rsvp_no':
        return g.rsvpStatus === 'no';
      case 'rsvp_maybe':
        return g.rsvpStatus === 'maybe';
      default:
        return true;
    }
  });

  const stats = {
    total: guests.length,
    willInvite: guests.filter(g => g.status === 'will_invite').length,
    notInvited: guests.filter(g => g.status === 'will_invite' && !g.invitationSentAt && !g.userId).length,
    invited: guests.filter(g => g.invitationSentAt).length,
    registered: guests.filter(g => g.userId).length,
    rsvpYes: guests.filter(g => g.rsvpStatus === 'yes').length,
    rsvpNo: guests.filter(g => g.rsvpStatus === 'no').length,
    rsvpMaybe: guests.filter(g => g.rsvpStatus === 'maybe').length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'will_invite':
        return <Badge className="bg-green-600">Skal invitere</Badge>;
      case 'maybe':
        return <Badge variant="secondary">Kanskje</Badge>;
      case 'not_inviting':
        return <Badge variant="outline">Ikke invitere</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'family':
        return <Badge variant="default">Familie</Badge>;
      case 'friends':
        return <Badge variant="secondary">Venner</Badge>;
      case 'work':
        return <Badge variant="outline">Jobb</Badge>;
      case 'other':
        return <Badge variant="outline">Annet</Badge>;
      default:
        return <Badge>{category}</Badge>;
    }
  };

  const getSideBadge = (side: string) => {
    switch (side) {
      case 'bride':
        return 'Brud';
      case 'groom':
        return 'Brudgom';
      case 'both':
        return 'Begge';
      default:
        return side;
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('no-NO', {
      day: '2-digit',
      month: 'short',
    });
  };

  if (loading) {
    return <div>Laster...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gjesteliste</h1>
          <p className="text-muted-foreground">
            Full oversikt over planlegging, invitasjoner, registreringer og RSVP
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleBulkSend} variant="default" disabled={sendingBulk || stats.notInvited === 0}>
            <Send className="mr-2 h-4 w-4" />
            {sendingBulk ? 'Sender...' : `Send invitasjoner (${stats.notInvited})`}
          </Button>
          <Button onClick={openAddDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Legg til gjest
          </Button>
        </div>
      </div>

      {/* Stats Cards - Conversion Funnel */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Skal invitere
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.willInvite}</div>
            <p className="text-xs text-muted-foreground">planlagt</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ikke invitert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.notInvited}</div>
            <p className="text-xs text-muted-foreground">venter på invitasjon</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Invitert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.invited}</div>
            <p className="text-xs text-muted-foreground">{stats.registered} registrert</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              RSVP Ja
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.rsvpYes}</div>
            <p className="text-xs text-muted-foreground">bekreftet</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              RSVP Nei
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.rsvpNo}</div>
            <p className="text-xs text-muted-foreground">{stats.rsvpMaybe} kanskje</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filterType === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('all')}
        >
          Alle ({guests.length})
        </Button>
        <Button
          variant={filterType === 'not_invited' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('not_invited')}
        >
          Ikke invitert ({stats.notInvited})
        </Button>
        <Button
          variant={filterType === 'invited_pending' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('invited_pending')}
        >
          Venter på registrering ({stats.invited - stats.registered})
        </Button>
        <Button
          variant={filterType === 'registered_pending' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('registered_pending')}
        >
          Venter på RSVP ({stats.registered - stats.rsvpYes - stats.rsvpNo - stats.rsvpMaybe})
        </Button>
        <Button
          variant={filterType === 'rsvp_yes' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('rsvp_yes')}
        >
          ✓ Ja ({stats.rsvpYes})
        </Button>
        <Button
          variant={filterType === 'rsvp_no' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('rsvp_no')}
        >
          ✗ Nei ({stats.rsvpNo})
        </Button>
        <Button
          variant={filterType === 'rsvp_maybe' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterType('rsvp_maybe')}
        >
          ? Kanskje ({stats.rsvpMaybe})
        </Button>
      </div>

      {/* Guest Table */}
      <Card>
        <CardHeader>
          <CardTitle>Gjester</CardTitle>
          <CardDescription>
            {filteredGuests.length} person(er)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Navn</TableHead>
                  <TableHead>E-post</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-center">Invitert</TableHead>
                  <TableHead className="text-center">Registrert</TableHead>
                  <TableHead className="text-center">RSVP</TableHead>
                  <TableHead className="w-25"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGuests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground">
                      Ingen gjester i denne kategorien
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredGuests.map((guest) => (
                    <TableRow key={guest.id}>
                      <TableCell className="font-medium">
                        {guest.name}
                        {guest.plusOne && <Users className="inline ml-1 h-3 w-3 text-muted-foreground" />}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {guest.email || '-'}
                      </TableCell>
                      <TableCell>{getStatusBadge(guest.status)}</TableCell>
                      <TableCell>{getCategoryBadge(guest.category)}</TableCell>
                      <TableCell className="text-sm">{getSideBadge(guest.side)}</TableCell>
                      <TableCell className="text-center">
                        {guest.invitationSentAt ? (
                          <div className="flex flex-col items-center">
                            <Check className="h-4 w-4 text-green-600" />
                            <span className="text-xs text-muted-foreground">{formatDate(guest.invitationSentAt)}</span>
                          </div>
                        ) : (
                          <X className="h-4 w-4 text-gray-300" />
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {guest.userId ? (
                          <div className="flex flex-col items-center">
                            <Check className="h-4 w-4 text-green-600" />
                            <span className="text-xs text-muted-foreground">{formatDate(guest.registeredAt)}</span>
                          </div>
                        ) : guest.invitationSentAt ? (
                          <Clock className="h-4 w-4 text-orange-500" />
                        ) : (
                          <X className="h-4 w-4 text-gray-300" />
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {guest.rsvpStatus === 'yes' && (
                          <div className="flex flex-col items-center">
                            <Check className="h-4 w-4 text-green-600" />
                            <span className="text-xs text-muted-foreground">{formatDate(guest.rsvpAt)}</span>
                          </div>
                        )}
                        {guest.rsvpStatus === 'no' && (
                          <div className="flex flex-col items-center">
                            <X className="h-4 w-4 text-red-600" />
                            <span className="text-xs text-muted-foreground">{formatDate(guest.rsvpAt)}</span>
                          </div>
                        )}
                        {guest.rsvpStatus === 'maybe' && (
                          <div className="flex flex-col items-center">
                            <span className="text-sm">?</span>
                            <span className="text-xs text-muted-foreground">{formatDate(guest.rsvpAt)}</span>
                          </div>
                        )}
                        {!guest.rsvpStatus && guest.userId && (
                          <Clock className="h-4 w-4 text-orange-500" />
                        )}
                        {!guest.rsvpStatus && !guest.userId && (
                          <X className="h-4 w-4 text-gray-300" />
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(guest)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Rediger
                            </DropdownMenuItem>
                            {!guest.userId && guest.email && (
                              <DropdownMenuItem onClick={() => handleSendInvitation(guest.id)}>
                                <Mail className="mr-2 h-4 w-4" />
                                {guest.invitationSentAt ? 'Send på nytt' : 'Send invitasjon'}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => {
                                setGuestToDelete(guest.id);
                                setDeleteDialogOpen(true);
                              }}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Slett
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingGuest ? 'Rediger gjest' : 'Legg til gjest'}
            </DialogTitle>
            <DialogDescription>
              Fyll inn informasjon om gjesten
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Navn *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-post</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="will_invite">Skal invitere</SelectItem>
                      <SelectItem value="maybe">Kanskje</SelectItem>
                      <SelectItem value="not_inviting">Ikke invitere</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Kategori</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="family">Familie</SelectItem>
                      <SelectItem value="friends">Venner</SelectItem>
                      <SelectItem value="work">Jobb</SelectItem>
                      <SelectItem value="other">Annet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="side">Side</Label>
                  <Select value={side} onValueChange={setSide}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bride">Brud</SelectItem>
                      <SelectItem value="groom">Brudgom</SelectItem>
                      <SelectItem value="both">Begge</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notater</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="F.eks. kosthold, +1 navn, osv."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="plusOne"
                  checked={plusOne}
                  onCheckedChange={(checked) => setPlusOne(checked as boolean)}
                />
                <label
                  htmlFor="plusOne"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Kan ta med +1
                </label>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <DialogFooter>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Lagrer...' : editingGuest ? 'Oppdater' : 'Legg til'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Slett gjest?</AlertDialogTitle>
            <AlertDialogDescription>
              Dette vil permanent slette denne gjesten fra listen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Slett
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
