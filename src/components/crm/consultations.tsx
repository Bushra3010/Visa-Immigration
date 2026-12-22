"use client";

import { CalendarClock } from "lucide-react";
import { updateCrmConsultation } from "@/lib/crm/actions/consultations";
import { SelectField, TextField } from "./fields";
import { ActionButton, CrmForm, Modal } from "./interactive";

const STATUSES = [
  { value: "requested", label: "Requested" }, { value: "confirmed", label: "Confirmed" }, { value: "completed", label: "Completed" },
  { value: "no_show", label: "No show" }, { value: "cancelled", label: "Cancelled" },
];

/** Confirm in one click, or change the status / time in a dialog. */
export function ConsultationActions({ id, code, status, date, time }: { id: string; code: string; status: string; date: string; time: string }) {
  return (
    <span className="flex flex-wrap items-center justify-end gap-2">
      {status === "requested" && <ActionButton action={updateCrmConsultation} fields={{ id, status: "confirmed" }} variant="primary">Confirm</ActionButton>}
      {status === "confirmed" && <ActionButton action={updateCrmConsultation} fields={{ id, status: "completed" }}>Mark done</ActionButton>}
      <Modal trigger={<><CalendarClock className="size-4" />Update</>} title={`Update ${code}`} description="Times are in IST. Tell the client about any change; no message is sent from here." triggerVariant="ghost" size="sm">
        <CrmForm action={updateCrmConsultation}>
          <input type="hidden" name="id" value={id} />
          <SelectField label="Status" name="status" options={STATUSES} defaultValue={status} allowEmpty={false} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Date" name="date" type="date" defaultValue={date} />
            <TextField label="Time" name="time" type="time" defaultValue={time} />
          </div>
        </CrmForm>
      </Modal>
    </span>
  );
}
