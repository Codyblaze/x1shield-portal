import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { RecentVerification } from "@/lib/types";

type RecentActivityProps = {
  rows: RecentVerification[];
};

const shortenWallet = (address: string) =>
  `${address.slice(0, 6)}...${address.slice(-4)}`;

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export function RecentActivity({ rows }: RecentActivityProps) {
  if (rows.length === 0) {
    return (
      <p className="px-3 py-10 text-center text-sm text-muted-foreground">
        No verifications recorded yet.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Wallet</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead className="text-right">Risk</TableHead>
          <TableHead className="text-right">Time</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="font-mono text-xs">
              {shortenWallet(row.walletAddress)}
            </TableCell>
            <TableCell>
              {row.isHuman ? (
                <Badge>Human</Badge>
              ) : (
                <Badge variant="destructive">Bot</Badge>
              )}
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {row.flagReason ?? "—"}
            </TableCell>
            <TableCell className="text-right font-mono text-xs">
              {row.riskScore}
            </TableCell>
            <TableCell className="text-right text-xs text-muted-foreground">
              {formatTime(row.timestamp)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
