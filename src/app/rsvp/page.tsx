'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type GuestData = {
  id: string;
  name: string;
  email: string | null;
  plusOne: boolean;
  rsvpStatus: string | null;
  dietaryRestrictions: string | null;
  plusOneName: string | null;
  rsvpAt: string | null;
};

export default function RSVPPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [guest, setGuest] = useState<GuestData | null>(null);
  const [error, setError] = useState('');

  // Form state
  const [rsvpStatus, setRsvpStatus] = useState('');
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [plusOneName, setPlusOneName] = useState('');

  useEffect(() => {
    fetchRSVPStatus();
  }, []);

  async function fetchRSVPStatus() {
    try {
      const response = await fetch('/api/rsvp');

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Kunne ikke hente RSVP-status');
      }

      const data = await response.json();
      setGuest(data.guest);

      // Pre-fill form if RSVP already exists
      if (data.guest.rsvpStatus) {
        setRsvpStatus(data.guest.rsvpStatus);
        setDietaryRestrictions(data.guest.dietaryRestrictions || '');
        setPlusOneName(data.guest.plusOneName || '');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rsvpStatus,
          dietaryRestrictions: dietaryRestrictions || null,
          plusOneName: guest?.plusOne ? plusOneName || null : null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Kunne ikke lagre RSVP');
      }

      alert('RSVP lagret!');
      fetchRSVPStatus();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Laster...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !guest) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Feil</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>RSVP til bryllupet</CardTitle>
          <CardDescription>
            Hei {guest?.name}! Vennligst bekreft din deltakelse.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {guest?.rsvpAt && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-sm text-green-800">
                Du har allerede svart på invitasjonen (
                {new Date(guest.rsvpAt).toLocaleDateString('no-NO', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
                ). Du kan oppdatere svaret ditt nedenfor.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="rsvpStatus">Vil du delta? *</Label>
              <Select value={rsvpStatus} onValueChange={setRsvpStatus} required>
                <SelectTrigger>
                  <SelectValue placeholder="Velg et svar..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">✓ Ja, jeg kommer!</SelectItem>
                  <SelectItem value="no">✗ Nei, jeg kan dessverre ikke</SelectItem>
                  <SelectItem value="maybe">? Jeg er usikker</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {rsvpStatus === 'yes' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="dietaryRestrictions">
                    Kostholdsbehov eller allergier
                  </Label>
                  <Textarea
                    id="dietaryRestrictions"
                    value={dietaryRestrictions}
                    onChange={(e) => setDietaryRestrictions(e.target.value)}
                    placeholder="F.eks. vegetar, glutenfri, nøtteallergi..."
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    La oss vite hvis du har spesielle kostholdsønsker eller allergier
                  </p>
                </div>

                {guest?.plusOne && (
                  <div className="space-y-2">
                    <Label htmlFor="plusOneName">Navn på +1</Label>
                    <Input
                      id="plusOneName"
                      value={plusOneName}
                      onChange={(e) => setPlusOneName(e.target.value)}
                      placeholder="Fullt navn på din følge"
                    />
                    <p className="text-xs text-muted-foreground">
                      Du kan ta med deg en følge. Vennligst oppgi navnet deres.
                    </p>
                  </div>
                )}
              </>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={submitting || !rsvpStatus}
                className="flex-1"
              >
                {submitting ? 'Lagrer...' : guest?.rsvpAt ? 'Oppdater RSVP' : 'Send RSVP'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/')}
              >
                Tilbake
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
