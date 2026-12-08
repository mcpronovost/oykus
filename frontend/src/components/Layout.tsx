import { OykCoreHeader, OykCoreSidebar, OykCoreFooter } from "@/components/core";
import { OykScrollbar } from "@/components/ui";

interface OykLayoutProps {
  children: React.ReactNode;
  hidden?: boolean;
}

export default function OykLayout({ children, hidden }: OykLayoutProps) {
  if (hidden) return children;

  return (
    <div className="oyk-core">
      <OykCoreHeader />
      <OykCoreSidebar />
      <main className="oyk-core-main">
        <div className="oyk-core-main-content">
          <OykScrollbar>
            {children}
            <OykCoreFooter />
          </OykScrollbar>
        </div>
      </main>
    </div>
  );
}
