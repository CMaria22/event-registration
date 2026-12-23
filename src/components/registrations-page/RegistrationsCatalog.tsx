"use client";

import { deleteRegistration, getMyRegistrations } from "@/lib/events-api";
import { ApiError } from "@/lib/events-api";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { RegistrationCard } from "./RegistrationCard";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import Modal, { ModalState } from "../reusable-ui/Modal";
import { sleep } from "../reusable-ui/RegisterButton";
import { Registration } from "@/schemas/registration";
import { useRegistrations } from "@/providers/RegistrationProvider";

type RegistrationsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; registrations: Registration[] };
type TabValue = "upcoming" | "past";

export default function RegistrationsCatalog() {
  const { userId } = useAuth();
  const [status, setStatus] = useState<RegistrationsState>({ status: "idle" });
  const [errorDelete, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState<TabValue>("upcoming");
  const [state, setState] = useState<ModalState>({
    isOpen: false,
    id: "",
    event_name: "",
  });
  const { refreshEvent } = useRegistrations();
  useEffect(() => {
    if (!userId) {
      setStatus({
        status: "error",
        message: "This user is not authenticated!",
      });
      return;
    }

    let cancelled = false;
    setStatus({ status: "loading" });

    getMyRegistrations(userId)
      .then((registrations) => {
        if (cancelled) return;
        setStatus({ status: "success", registrations });
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus({ status: "error", message: err.message });
      });

    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  const handleDelete = async (id: string) => {
    if (status.status !== "success") return;
    const eventId = status.registrations.find((r) => r.id === id)?.id_event;
    
    setDeleteError(null);
    setDeletingId(true);
    try {
      await sleep(2000)
      await deleteRegistration(id);
      setStatus((prev) =>
        prev.status === "success"
          ? {
              status: "success",
              registrations: prev.registrations.filter((r) => r.id !== id),
            }
          : prev,
      );
       if (eventId) await refreshEvent(eventId);
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : "Could not delete registration",
      );
    } finally {
      setDeletingId(false);
    }
  };

  const { upcoming, past } = useMemo(() => {
    if (status.status !== "success") return { upcoming: [], past: [] };
    const today = new Date().toISOString().slice(0, 10);
    const sorted = [...status.registrations].sort((a, b) =>
      a.event_date.localeCompare(b.event_date),
    );
    return {
      upcoming: sorted.filter((r) => r.event_date >= today),
      past: sorted.filter((r) => r.event_date < today).reverse(),
    };
  }, [status]);

  if (status.status === "loading") return <p>Loading...</p>;

  if (status.status === "error")
    return (
      <div role="alert">
        <p>{status.message}</p>
        <button onClick={() => setReloadKey((k) => k + 1)}>Retry</button>
      </div>
    );

  if (status.status === "success" && status.registrations.length === 0)
    return <p>No registrations found.</p>;
  const visible = tab === "upcoming" ? upcoming : past;
  return (
    <Box sx={{ width: "100%" }}>
      <Tabs
        value={tab}
        onChange={(_, newValue: TabValue) => setTab(newValue)}
        aria-label="Registrations"
        sx={{
          "& .MuiTab-root": {
            textTransform: "none",
            fontWeight: 600,
            fontSize: 15,
          },
          "& .MuiTab-root.Mui-selected": { color: "#6338F5" },
          "& .MuiTabs-indicator": { backgroundColor: "#6338F5" },
        }}
      >
        <Tab
          value="upcoming"
          label={`Upcoming ${upcoming.length}`}
          id="tab-upcoming"
          aria-controls="panel-registrations"
        />
        <Tab
          value="past"
          label={`Past ${past.length}`}
          id="tab-past"
          aria-controls="panel-registrations"
        />
      </Tabs>

      <div
        role="tabpanel"
        id="panel-registrations"
        aria-labelledby={`tab-${tab}`}
        className="mt-6 flex flex-col gap-4"
      >
        {visible.length === 0 ? (
          <p>
            {tab === "upcoming"
              ? "No upcoming registrations."
              : "No past registrations."}
          </p>
        ) : (
          visible.map((registration, index) => (
            <RegistrationCard
              key={registration.id}
              registration={registration}
              colorIndex={index}
              onCancel={() =>
                setState({
                  isOpen: true,
                  id: registration.id,
                  event_name: registration.event_name,
                })
              }
            />
          ))
        )}
        <Modal
          isOpen={state.isOpen}
          onCancel={() => {
            setState({ isOpen: false, id: "", event_name: "" });
          }}
          onClose={async () => {
            await handleDelete(state.id);
            setState({ isOpen: false, id: "", event_name: "" });
          }}
          loading={deletingId}
          title={"Cancel this registration?"}
          description={`You will lose your reserved seat for ${state.event_name}`}
          labelledBy="remove-registration-modal"
        />

        {errorDelete && <p role="alert">Error: {errorDelete}</p>}
      </div>
    </Box>
  );
}
