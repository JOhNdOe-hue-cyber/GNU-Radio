import TourNavigation from "@/components/TourNavigation";

export default function TourLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pb-24">{children}</div>
      <TourNavigation />
    </>
  );
}
