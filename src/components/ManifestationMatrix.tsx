import React, { useState } from "react";
import { ManifestationDomain } from "../types";
import { Edit3, Check, Trash2, HelpCircle } from "lucide-react";

interface ManifestationMatrixProps {
  domains: ManifestationDomain[];
  onUpdateDomain: (id: string, updated: Partial<ManifestationDomain>) => void;
  onResetDomains: () => void;
  onAddEvent: (type: string, payload: any) => void;
}

export const ManifestationMatrix: React.FC<ManifestationMatrixProps> = ({
  domains,
  onUpdateDomain,
  onResetDomains,
  onAddEvent,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ManifestationDomain>>({});

  const startEditing = (domain: ManifestationDomain) => {
    setEditingId(domain.id);
    setEditForm({ ...domain });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEditing = (id: string) => {
    onUpdateDomain(id, editForm);
    onAddEvent("DOMAIN_MANIFESTATION_UPDATE", {
      id,
      name: editForm.name,
      constraints: editForm.hardConstraints,
      intervention: editForm.collapsedIntervention,
    });
    setEditingId(null);
    setEditForm({});
  };

  return (
    <div className="flex flex-col bg-[#09090B] border border-[#27272A] p-3 font-mono leading-tight flex-1">
      <div className="flex justify-between items-center mb-2.5 select-none border-b border-zinc-900 pb-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
            Domain Manifestation Matrix (H*)
          </span>
          <span className="text-[8px] text-emerald-500 bg-emerald-950 px-1 border border-emerald-900 uppercase rounded">
            Arc-Consistency Active
          </span>
        </div>
        <button
          onClick={() => {
            onResetDomains();
            onAddEvent("DOMAIN_MANIFEST_RESET", { triggered_by: "USER" });
          }}
          className="text-[8px] bg-zinc-900 hover:bg-zinc-800 text-zinc-400 border border-zinc-800 px-2 py-0.5 rounded font-bold transition-all cursor-pointer"
        >
          Reset Archetypes
        </button>
      </div>

      <div className="flex-1 space-y-1">
        {/* Table Header */}
        <div className="grid grid-cols-12 text-[9px] text-[#52525B] uppercase px-2 mb-1.5 font-bold select-none">
          <div className="col-span-3">Domain</div>
          <div className="col-span-3">Hard Constraints (C)</div>
          <div className="col-span-6">Present Collapsed Intervention</div>
        </div>

        {/* Dynamic Matrix Rows */}
        {domains.map((domain) => {
          const isEditing = editingId === domain.id;

          return (
            <div
              key={domain.id}
              className={`grid grid-cols-12 text-xs bg-[#18181B] p-2 items-center hover:bg-[#27272A] border-l-2 border-cyan-500 rounded transition-all duration-150 ${
                isEditing ? "ring-1 ring-cyan-500 bg-[#1c1c1e]" : ""
              }`}
            >
              {isEditing ? (
                // Editing Form Inline State
                <>
                  <div className="col-span-3 flex flex-col pr-1">
                    <span className="text-[9px] text-zinc-500 uppercase">Name</span>
                    <input
                      type="text"
                      value={editForm.name || ""}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="bg-black text-white text-xs px-1 border border-zinc-700/50 rounded focus:outline-none"
                    />
                  </div>
                  <div className="col-span-3 flex flex-col pr-1">
                    <span className="text-[9px] text-zinc-500 uppercase">Limit</span>
                    <input
                      type="text"
                      value={editForm.hardConstraints || ""}
                      onChange={(e) => setEditForm({ ...editForm, hardConstraints: e.target.value })}
                      className="bg-black text-rose-400 text-xs px-1 border border-zinc-700/50 rounded focus:outline-none"
                    />
                  </div>
                  <div className="col-span-6 flex items-center justify-between">
                    <div className="flex-1 flex flex-col pr-2">
                      <span className="text-[9px] text-zinc-500 uppercase">Intervention</span>
                      <input
                        type="text"
                        value={editForm.collapsedIntervention || ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, collapsedIntervention: e.target.value })
                        }
                        className="bg-black text-cyan-200 text-xs px-1 border border-zinc-700/50 rounded focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => saveEditing(domain.id)}
                        className="p-1 text-emerald-400 hover:bg-emerald-950/40 rounded transition"
                        title="Save Changes"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={cancelEditing}
                        className="p-1 text-zinc-400 hover:bg-zinc-800 rounded transition"
                        title="Cancel"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                // Static Row Display State
                <>
                  <div className="col-span-3 font-semibold text-zinc-100 flex items-center gap-1.5">
                    {domain.name}
                    <button
                      onClick={() => startEditing(domain)}
                      className="p-0.5 text-[#52525B] hover:text-cyan-400 rounded transition cursor-pointer"
                      title="Edit Vector Matrix"
                    >
                      <Edit3 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                  <div className="col-span-3 text-[10px] text-rose-400/90 font-medium">
                    {domain.hardConstraints}
                  </div>
                  <div className="col-span-6 text-cyan-200/95 leading-snug flex items-center justify-between group">
                    <span>{domain.collapsedIntervention}</span>
                    <span className="text-[8px] text-[#52525B] bg-black/60 px-1 border border-zinc-900 group-hover:text-cyan-500 rounded transition select-none">
                      R: {domain.resonanceScore.toFixed(1)}/10
                    </span>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
