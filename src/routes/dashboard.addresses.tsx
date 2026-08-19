import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/site/primitives";
import { useApp } from "@/store/app-store";

export const Route = createFileRoute("/dashboard/addresses")({
  head: () => ({
    meta: [
      { title: "Saved Addresses | GlamRide" },
      {
        name: "description",
        content: "Manage the homes and offices where GlamRide experts come to you.",
      },
      { property: "og:title", content: "Saved Addresses | GlamRide" },
      { property: "og:description", content: "Manage where your experts arrive." },
    ],
  }),
  component: Addresses,
});

function Addresses() {
  const { addresses, addressesLoading, addAddress } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ hno: "", landmark: "", address: "", city: "", pincode: "" });

  const submit = async () => {
    if (!form.address || !form.city || !form.pincode) {
      toast.error("Add a street, city and pincode");
      return;
    }
    setSaving(true);
    const saved = await addAddress(form);
    setSaving(false);
    if (saved) {
      toast.success("Address saved");
      setForm({ hno: "", landmark: "", address: "", city: "", pincode: "" });
      setShowForm(false);
    } else {
      toast.error("Couldn't save this address. Please try again.");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Saved addresses</h1>
        <Button variant="outline" className="rounded-full" onClick={() => setShowForm((s) => !s)}>
          <Plus className="size-4" /> Add address
        </Button>
      </div>
      <p className="mt-2 text-muted-foreground">
        Addresses you save here are also available during checkout.
      </p>

      {showForm && (
        <div className="mt-6 max-w-lg rounded-3xl border border-dashed border-border p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="hno">House / flat no.</Label>
              <Input
                id="hno"
                value={form.hno}
                onChange={(e) => setForm({ ...form, hno: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="landmark">Landmark</Label>
              <Input
                id="landmark"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="address">Street address</Label>
              <Input
                id="address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="pin">Pincode</Label>
              <Input
                id="pin"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              />
            </div>
          </div>
          <Button className="mt-4 rounded-full" disabled={saving} onClick={submit}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : "Save address"}
          </Button>
        </div>
      )}

      {addressesLoading ? (
        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading addresses…
        </div>
      ) : addresses.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={MapPin}
            title="No addresses yet"
            body="Add an address so we know where to send your expert."
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <div
              key={a.id ?? `${a.address}-${a.pincode}`}
              className="rounded-3xl border border-border bg-card p-6 shadow-soft"
            >
              <p className="flex items-center gap-2 font-semibold">
                <MapPin className="size-4 text-primary" /> {a.landmark || a.city}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {[a.hno, a.address].filter(Boolean).join(", ")}, {a.city} — {a.pincode}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
