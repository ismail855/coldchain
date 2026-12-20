import { Alert, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import { api, Incident, Truck } from "../app/api";
import { errorText, notify, useAppDispatch } from "../app/store";

function IncidentItem({
  incident,
  trucks,
}: {
  incident: Incident;
  trucks: Truck[];
}) {
  const {
    data: plans = [],
    isError,
    isLoading,
  } = api.usePlansQuery(incident.id);
  const [propose] = api.useProposeMutation();
  const [decide] = api.useDecideMutation();
  const dispatch = useAppDispatch();
  const code = (id: string) => trucks.find((t) => t.id === id)?.code ?? "?";

  const approveTwice = async (id: string) => {
    const res = await Promise.all(
      ["Manager A", "Manager B"].map((dispatcher) =>
        decide({ id, incidentId: incident.id, action: "approve", dispatcher }),
      ),
    );
    dispatch(
      notify(
        res
          .map(
            (r, i) =>
              `Manager ${"AB"[i]}: ${"error" in r ? errorText(r.error) : "approved"}`,
          )
          .join(" · "),
      ),
    );
  };
  const run = (p: { unwrap(): Promise<unknown> }, ok: string) =>
    p
      .unwrap()
      .then(() => dispatch(notify(ok)))
      .catch((e) => dispatch(notify(errorText(e))));

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography fontWeight={700}>
          {code(incident.truckId)} cooling incident
        </Typography>
        <Button
          variant="contained"
          size="small"
          onClick={() => run(propose(incident.id), "Rescue plan created")}
        >
          Create rescue plan
        </Button>
      </Stack>
      {isError && (
        <Alert severity="error" sx={{ mt: 1.5 }}>
          Could not load rescue plans.
        </Alert>
      )}
      {!isError && !isLoading && plans.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          No rescue plan yet. Click “Create rescue plan”.
        </Typography>
      )}
      {plans.map((p) => (
        <Stack
          key={p.id}
          spacing={1}
          sx={{
            mt: 1.5,
            p: 1.5,
            borderRadius: 2,
            bgcolor: "background.default",
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="body2" fontWeight={700}>
              Plan {p.id.slice(0, 8)}
            </Typography>
            <Chip
              size="small"
              label={p.status.toLowerCase()}
              color={
                p.status === "APPROVED"
                  ? "success"
                  : p.status === "REJECTED"
                    ? "error"
                    : "default"
              }
            />
          </Stack>
          {p.moves.length === 0 ? (
            <Alert severity="warning">
              No compatible truck has space for this cargo.
            </Alert>
          ) : (
            p.moves.map((m, i) => (
              <Typography key={i} variant="body2">
                Move {m.pallets} pallets to <b>{code(m.toTruckId)}</b>
              </Typography>
            ))
          )}
          {p.unplaced.length > 0 && (
            <Alert severity="warning">
              {p.unplaced.length} shipment(s) cannot be placed in full.
            </Alert>
          )}
          {p.status === "PROPOSED" && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                size="small"
                variant="outlined"
                disabled={p.moves.length === 0}
                onClick={() =>
                  run(
                    decide({
                      id: p.id,
                      incidentId: incident.id,
                      action: "approve",
                      dispatcher: "Manager A",
                    }),
                    "Plan approved",
                  )
                }
              >
                Approve
              </Button>
              <Button
                size="small"
                disabled={p.moves.length === 0}
                onClick={() => approveTwice(p.id)}
              >
                Approve as two managers
              </Button>
              <Button
                size="small"
                color="error"
                onClick={() =>
                  run(
                    decide({
                      id: p.id,
                      incidentId: incident.id,
                      action: "reject",
                      dispatcher: "Manager A",
                    }),
                    "Plan rejected",
                  )
                }
              >
                Reject
              </Button>
            </Stack>
          )}
        </Stack>
      ))}
    </Paper>
  );
}

export function IncidentPanel({ trucks }: { trucks: Truck[] }) {
  const { data = [] } = api.useIncidentsQuery();
  const open = data.filter((i) => i.status === "OPEN");
  return (
    <Stack spacing={1.5}>
      <Typography variant="h6">Open incidents</Typography>
      {open.length === 0 && (
        <Typography color="text.secondary">
          None. Use “Fail cooling” on a truck to start a rescue.
        </Typography>
      )}
      {open.map((i) => (
        <IncidentItem key={i.id} incident={i} trucks={trucks} />
      ))}
    </Stack>
  );
}
