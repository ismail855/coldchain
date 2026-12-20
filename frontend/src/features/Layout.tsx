import { Box, Stack, Typography, List, ListItemButton } from "@mui/material";
import { ReactNode } from "react";

const links = [
  ["Overview", "overview"],
  ["Fleet", "fleet"],
  ["Incidents", "incidents"],
  ["Activity", "activity"],
];
export function Layout({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" } }}>
      <Box
        component="nav"
        sx={{
          width: { lg: 240 },
          flexShrink: 0,
          p: 2,
          borderRight: { lg: 1 },
          borderColor: { lg: "divider" },
          position: { lg: "sticky" },
          top: 0,
          height: { lg: "100vh" },
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ px: 1, mb: { lg: 3 } }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              bgcolor: "primary.main",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontWeight: 700,
            }}
          >
            C
          </Box>
          <Typography variant="h6">ColdChain</Typography>
        </Stack>

        <List
          sx={{
            display: "flex",
            flexDirection: { xs: "row", lg: "column" },
            gap: 0.5,
            overflowX: "auto",
          }}
        >
          {links.map(([label, id]) => (
            <ListItemButton
              key={id}
              component="a"
              href={`#${id}`}
              sx={{ borderRadius: 2, flexGrow: 0, color: "text.secondary" }}
            >
              {label}
            </ListItemButton>
          ))}
        </List>
      </Box>
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
        {children}
      </Box>
    </Box>
  );
}
