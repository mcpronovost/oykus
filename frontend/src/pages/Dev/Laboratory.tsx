import { OykGrid } from "@/components/ui";

export default function OykDevLaboratory() {
  return (
    <div className="oyk-dev-laboratory">
      <OykGrid>
        <h1>Laboratory</h1>
        <code style={{ whiteSpace: "pre-wrap" }}>
          {`
/
├── /dashboard
│   └── /goals
├── /encyclopedia
│   ├── /timeline
│   ├── /characters
│   └── /world
└── /notes
    └── /references
          `}
        </code>
      </OykGrid>
    </div>
  );
}
