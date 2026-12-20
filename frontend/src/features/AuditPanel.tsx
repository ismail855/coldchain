import {
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { api } from "../app/api";

export function AuditPanel() {
  const { data = [] } = api.useAuditQuery();
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Stack spacing={1.5}>
        <Typography variant="h6">Activity log</Typography>
        <TableContainer sx={{ maxHeight: 320 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Time</TableCell>
                <TableCell>Truck</TableCell>
                <TableCell>Event</TableCell>
                <TableCell>By</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    {new Date(a.createdAt).toLocaleTimeString()}
                  </TableCell>
                  <TableCell>
                    {a?.details?.allocations?.length
                      ? a.details.allocations.map((d) => d.truckCode)
                      : a?.details?.moves?.length
                        ? a.details.moves.map(
                            (d) => `Moved ${d.fromTruck.code} → ${d.toTruck.code}`,
                          )
                        : a?.details?.type === "COOLING_FAILURE"
                          ? a.details.truckCode
                          : "-"}
                  </TableCell>
                  <TableCell>
                    {a.action.replace("_", " ").toLowerCase()}
                  </TableCell>
                  <TableCell>{a.actor}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
    </Paper>
  );
}
