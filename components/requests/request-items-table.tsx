import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { kg, money } from "@/lib/format";
import type { RequestItem } from "@/types";

/** Estimated vs actual weights and recycling summary per category. */
export function RequestItemsTable({
  items,
  showRecycling = true,
}: {
  items: RequestItem[];
  showRecycling?: boolean;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Category</TableHead>
          <TableHead>Unit price</TableHead>
          <TableHead>Estimated</TableHead>
          <TableHead>Actual</TableHead>
          {showRecycling && (
            <>
              <TableHead>Recyclable</TableHead>
              <TableHead>Non-recyclable</TableHead>
              <TableHead>Processing</TableHead>
            </>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((i) => (
          <TableRow key={i.category}>
            <TableCell className="font-semibold">{i.categoryName}</TableCell>
            <TableCell>{money(i.unitPrice)}/kg</TableCell>
            <TableCell>{kg(i.estimatedWeight)}</TableCell>
            <TableCell>{i.actualWeight !== undefined ? kg(i.actualWeight) : "—"}</TableCell>
            {showRecycling && (
              <>
                <TableCell>{i.recyclableWeight !== undefined ? kg(i.recyclableWeight) : "—"}</TableCell>
                <TableCell>{i.nonRecyclableWeight !== undefined ? kg(i.nonRecyclableWeight) : "—"}</TableCell>
                <TableCell>
                  <Badge variant={i.processingStatus === "PROCESSED" ? "success" : "neutral"}>
                    {i.processingStatus === "PROCESSED" ? "Processed" : "Pending"}
                  </Badge>
                  {i.recyclingCenterName && (
                    <p className="mt-1 text-xs text-muted-foreground">{i.recyclingCenterName}</p>
                  )}
                </TableCell>
              </>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
