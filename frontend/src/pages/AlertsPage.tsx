import { useEffect, useState } from "react";
import { getAlerts, deleteAlert } from "../api/client";
import type { Alert } from "../types";
import AlertList from "../components/AlertList";
import Spinner from "../components/Spinner";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => getAlerts().then(setAlerts);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    await deleteAlert(id);
    load();
  };

  if (loading) return <Spinner label="Carico gli alert..." />;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Tutti gli alert</h1>
      <AlertList alerts={alerts} onDelete={handleDelete} showProduct />
    </div>
  );
}
