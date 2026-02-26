import React, { useState } from 'react';
import { ArrowLeft, Plus, Trash2, ExternalLink } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SiTelegram } from 'react-icons/si';
import { useAuth } from '../contexts/AuthContext';
import { useGetHelpLinks, useAddHelpLink, useRemoveHelpLink } from '../hooks/useQueries';

export default function HelpSupportPage() {
  const { isAdmin } = useAuth();
  const { data: helpLinks, isLoading } = useGetHelpLinks();
  const addLink = useAddHelpLink();
  const removeLink = useRemoveHelpLink();

  const [showForm, setShowForm] = useState(false);
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addLink.mutateAsync({ url: url.trim(), description: description.trim() });
    setUrl('');
    setDescription('');
    setShowForm(false);
  };

  const handleRemove = async (index: number) => {
    await removeLink.mutateAsync(BigInt(index));
  };

  // Always show default link if no links exist
  const displayLinks = helpLinks && helpLinks.length > 0
    ? helpLinks
    : [{ url: 'https://t.me/kuberpanelgroup', description: 'Kuber Panel Official Support Group' }];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/dashboard">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-gold">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-brand font-bold gold-text">Help & Support</h1>
      </div>

      {/* Info card */}
      <div className="navy-card rounded-xl p-4 mb-6 border border-blue-500/20 bg-blue-500/5">
        <p className="text-sm text-foreground/80 mb-1 font-medium">Need help?</p>
        <p className="text-xs text-muted-foreground">
          Join our Telegram support group for instant assistance from our team.
        </p>
      </div>

      {/* Admin add form */}
      {isAdmin && (
        <div className="mb-6">
          <Button
            onClick={() => setShowForm(!showForm)}
            className="w-full gold-gradient text-navy font-bold gap-2 mb-3"
          >
            <Plus className="w-4 h-4" />
            {showForm ? 'Cancel' : 'Add Support Link'}
          </Button>

          {showForm && (
            <form onSubmit={handleAdd} className="navy-card rounded-xl p-4 space-y-3">
              <div className="space-y-1">
                <Label className="text-sm text-foreground/80">Telegram URL</Label>
                <Input
                  type="url"
                  placeholder="https://t.me/groupname"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                  className="bg-secondary/50 border-border/60 focus:border-gold/60"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-sm text-foreground/80">Description</Label>
                <Input
                  type="text"
                  placeholder="e.g. Official Support Group"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="bg-secondary/50 border-border/60 focus:border-gold/60"
                />
              </div>
              <Button
                type="submit"
                disabled={addLink.isPending}
                className="w-full gold-gradient text-navy font-bold"
              >
                {addLink.isPending ? 'Adding...' : 'Add Link'}
              </Button>
            </form>
          )}
        </div>
      )}

      {/* Links list */}
      <div className="space-y-3">
        <h2 className="font-semibold text-foreground/80 text-sm uppercase tracking-wider">Support Channels</h2>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : (
          displayLinks.map((link, i) => (
            <div key={i} className="navy-card rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <SiTelegram className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm">{link.description}</p>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 mt-0.5"
                >
                  {link.url}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              {isAdmin && helpLinks && helpLinks.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(i)}
                  disabled={removeLink.isPending}
                  className="text-muted-foreground hover:text-destructive flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
