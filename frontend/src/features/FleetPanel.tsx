import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";

import { api, Truck } from "../app/api";
import { errorText, notify, useAppDispatch } from "../app/store";
import { zoneColor as color } from "../app/theme";

export function FleetPanel({ trucks }: { trucks: Truck[] }) {
  const [alert] = api.useAlertMutation();
  const [restartTruck] = api.useRestartTruckMutation();

  const dispatch = useAppDispatch();

  const fail = (truckCode: string) =>
    alert({
      eventId: crypto.randomUUID(),
      truckCode,
      type: "COOLING_FAILURE",
    })
      .unwrap()
      .then(() => dispatch(notify(`Cooling failure reported for ${truckCode}`)))
      .catch((e) => dispatch(notify(errorText(e))));

  const restart = (truckId: string, truckCode: string) =>
    restartTruck(truckId)
      .unwrap()
      .then(() => dispatch(notify(`${truckCode} restarted successfully`)))
      .catch((e) => dispatch(notify(errorText(e))));

  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
      }}
    >
      {trucks.map((t) => (
        <Card
          key={t.id}
          variant="outlined"
          sx={{
            outline: t.status === "FAILED" ? "1px solid #d03a3a" : "none",
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6">{t.code}</Typography>

              <Chip
                size="small"
                label={
                  t.status === "FAILED"
                    ? "Cooling failed"
                    : t.tempZone === "FROZEN"
                      ? "Frozen −20°C"
                      : "Chilled 2–8°C"
                }
                sx={{
                  fontWeight: 700,
                  borderRadius: 1.5,
                  color: t.status === "FAILED" ? "#b02a2a" : color[t.tempZone],
                  bgcolor:
                    (t.status === "FAILED" ? "#d03a3a" : color[t.tempZone]) +
                    "1f",
                }}
              />
            </Stack>

            <Typography variant="body2" color="text.secondary">
              {t.origin} to {t.destination}
            </Typography>

            {/* Pallet slots */}
            <Box
              role="img"
              aria-label={`${t.usedSlots} of ${t.capacity} slots used`}
              sx={{
                my: 1.5,
                p: 0.75,
                bgcolor: "background.default",
                borderRadius: 2,
                display: "grid",
                gridAutoFlow: "column",
                gridTemplateRows: "18px 18px",
                gridAutoColumns: "1fr",
                gap: "3px",
              }}
            >
              {Array.from({ length: t.capacity }, (_, i) => (
                <Box
                  key={i}
                  sx={{
                    borderRadius: 0.5,
                    bgcolor:
                      i < t.usedSlots
                        ? t.status === "FAILED"
                          ? "error.main"
                          : color[t.tempZone]
                        : "divider",
                  }}
                />
              ))}
            </Box>

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="body2">
                {t.usedSlots} / {t.capacity} pallets
              </Typography>

              {t.status === "FAILED" ? (
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={() => restart(t.id, t.code)}
                >
                  Restart Truck
                </Button>
              ) : (
                <Button size="small" color="error" onClick={() => fail(t.code)}>
                  Fail cooling
                </Button>
              )}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
