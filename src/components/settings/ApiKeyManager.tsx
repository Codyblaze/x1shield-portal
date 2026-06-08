"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Check, Copy, KeyRound, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { generateApiKey, revokeApiKey } from "@/server/keys";
import type { ProjectWithKeys } from "@/lib/types";

type ApiKeyManagerProps = {
  projects: ProjectWithKeys[];
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export function ApiKeyManager({ projects }: ApiKeyManagerProps) {
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pendingProjectId, setPendingProjectId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGenerate = (projectId: string) => {
    setPendingProjectId(projectId);
    startTransition(async () => {
      try {
        const result = await generateApiKey(projectId);
        setRevealedKey(result.rawKey);
        setCopied(false);
      } catch {
        toast.error("Could not generate API key.");
      } finally {
        setPendingProjectId(null);
      }
    });
  };

  const handleRevoke = (keyId: string) => {
    startTransition(async () => {
      try {
        await revokeApiKey(keyId);
        toast.success("API key revoked.");
      } catch {
        toast.error("Could not revoke API key.");
      }
    });
  };

  const handleCopy = async () => {
    if (!revealedKey) return;
    await navigator.clipboard.writeText(revealedKey);
    setCopied(true);
    toast.success("Copied to clipboard.");
  };

  return (
    <div className="flex flex-col gap-6">
      {projects.map((project) => (
        <Card key={project.id}>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                {project.name}
                <Badge variant="secondary">{project.environment}</Badge>
              </CardTitle>
              <CardDescription>Manage API keys for this project.</CardDescription>
            </div>
            <Button
              size="sm"
              onClick={() => handleGenerate(project.id)}
              disabled={isPending}
            >
              {isPending && pendingProjectId === project.id ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Plus />
              )}
              Generate New Key
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {project.apiKeys.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No API keys yet.
              </p>
            ) : (
              project.apiKeys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="size-4 text-muted-foreground" />
                    <div>
                      <p className="font-mono text-sm">{key.maskedKey}</p>
                      <p className="text-xs text-muted-foreground">
                        Created {formatDate(key.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {key.isActive ? (
                      <Badge>Active</Badge>
                    ) : (
                      <Badge variant="destructive">Revoked</Badge>
                    )}
                    {key.isActive && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => handleRevoke(key.id)}
                        disabled={isPending}
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ))}

      <Dialog
        open={revealedKey !== null}
        onOpenChange={(open) => {
          if (!open) setRevealedKey(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your new API key</DialogTitle>
            <DialogDescription>
              Copy this key now. For security it is hashed at rest and will never
              be shown again.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2">
            <Input readOnly value={revealedKey ?? ""} className="font-mono text-xs" />
            <Button size="icon" variant="outline" onClick={handleCopy}>
              {copied ? <Check className="text-primary" /> : <Copy />}
            </Button>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              This is the only time the full key will be visible. Store it in a
              secret manager before closing.
            </span>
          </div>

          <DialogFooter>
            <Button onClick={() => setRevealedKey(null)}>
              I have saved my key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
