"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";

type CleaningItem = {
  task: string;
  standard: boolean;
  deep: boolean;
  moveInOut: boolean;
};

type RoomChecklist = {
  name: string;
  items: CleaningItem[];
};

const checklistData: RoomChecklist[] = [
  {
    name: "Kitchen",
    items: [
      { task: "Sweep and mop", standard: true, deep: true, moveInOut: true },
      { task: "Thorough dusting", standard: true, deep: true, moveInOut: true },
      {
        task: "Sinks, fixtures, counters cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Exterior of appliances cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Exterior of cabinets and drawers cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      { task: "Remove cobwebs", standard: true, deep: true, moveInOut: true },
      {
        task: "Dust light fixtures and vents",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Exterior of range hood cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Stove top, burners, drip pans, and knobs cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Stainless steel polished",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Empty trash, wipe down trash can",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Switch plates wiped down",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Doorknobs cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Interior fridge, freezer, oven",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Interior cabinets and drawers",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Wipe down all doors and doorframes",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down baseboards",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Clean interior pantry and shelves",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Spot clean walls",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Wipe interior of windows (must be added on)",
        standard: false,
        deep: false,
        moveInOut: false,
      },
    ],
  },
  {
    name: "Bathrooms",
    items: [
      {
        task: "Counters, sinks, showers, bathtubs, fixtures",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Toilets cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Floors cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Carpeting vacuumed",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust light fixtures and vents",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust window sills",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Mirrors cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      { task: "Remove cobwebs", standard: true, deep: true, moveInOut: true },
      {
        task: "Empty trash, wipe down trash can",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Switch plates wiped down",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Doorknobs cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down doors and doorframes",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down baseboards",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down windowsills and window frames",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Clean linen closet",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Wipe down inside of cabinets and drawers",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Spot clean walls",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Wipe interior of windows (must be added on)",
        standard: false,
        deep: false,
        moveInOut: false,
      },
    ],
  },
  {
    name: "Bedrooms",
    items: [
      { task: "Sweep and mop", standard: true, deep: true, moveInOut: true },
      { task: "Remove cobwebs", standard: true, deep: true, moveInOut: true },
      {
        task: "Dust all surfaces and items",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust light fixtures and vents",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust windowsills",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      { task: "Make beds", standard: true, deep: true, moveInOut: true },
      {
        task: "Switch plates cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Doorknobs cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down windowsills and tracks",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down baseboards",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust blinds",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust ceiling fans",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down doors and door frames",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Clean inside closets",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Spot clean walls",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Wipe interior of windows (must be added on)",
        standard: false,
        deep: false,
        moveInOut: false,
      },
    ],
  },
  {
    name: "Common Areas",
    items: [
      { task: "Sweep and mop", standard: true, deep: true, moveInOut: true },
      { task: "Remove cobwebs", standard: true, deep: true, moveInOut: true },
      {
        task: "Dust all surfaces and items",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust light fixtures and vents",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust windowsills",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Switch plates cleaned",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Doorknobs cleaned and disinfected",
        standard: true,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down windowsills and tracks",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down baseboards",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust blinds",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Dust ceiling fans",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Wipe down doors and door frames",
        standard: false,
        deep: true,
        moveInOut: true,
      },
      {
        task: "Clean inside closets",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Spot clean walls",
        standard: false,
        deep: false,
        moveInOut: true,
      },
      {
        task: "Wipe interior of windows (must be added on)",
        standard: false,
        deep: false,
        moveInOut: false,
      },
    ],
  },
];

const cleanTypes = [
  { key: "standard", label: "Standard", suffix: " Clean" },
  { key: "deep", label: "Deep", suffix: " Clean" },
  { key: "moveInOut", label: "Move In/Out", suffix: "" },
] as const;

export default function CleaningChecklist() {
  const [activeTab, setActiveTab] = useState(0);
  const room = checklistData[activeTab];

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {checklistData.map((r, index) => (
          <button
            key={r.name}
            type="button"
            onClick={() => setActiveTab(index)}
            aria-pressed={activeTab === index}
            className={`h-12 rounded-md border font-semibold transition-colors ${
              activeTab === index
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card text-foreground hover:border-primary"
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-sm sm:text-base">
          <caption className="sr-only">{room.name} checklist</caption>
          <thead className="bg-secondary text-secondary-foreground">
            <tr>
              <th scope="col" className="px-3 py-3 text-left font-semibold sm:px-5">
                Task
              </th>
              {cleanTypes.map((type) => (
                <th
                  key={type.key}
                  scope="col"
                  className="w-[4.25rem] px-1 py-3 text-center text-xs font-semibold sm:w-32 sm:text-sm"
                >
                  {type.label}
                  <span className="hidden sm:inline">{type.suffix}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {room.items.map((item) => (
              <tr key={item.task} className="border-b last:border-b-0">
                <th scope="row" className="px-3 py-3 text-left font-normal sm:px-5">
                  {item.task}
                </th>
                {cleanTypes.map((type) => (
                  <td key={type.key} className="px-1 py-3 text-center">
                    {item[type.key] ? (
                      <Check aria-hidden className="inline-block h-5 w-5 text-primary" strokeWidth={3} />
                    ) : (
                      <X aria-hidden className="inline-block h-4 w-4 text-muted-foreground/40" />
                    )}
                    <span className="sr-only">{item[type.key] ? "Included" : "Not included"}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
