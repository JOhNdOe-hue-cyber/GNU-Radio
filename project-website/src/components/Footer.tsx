export default function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-400 py-8 mt-auto">
      <div className="container mx-auto px-4 text-center">
        <p>&copy; {new Date().getFullYear()} OFDM Senior Project. All rights reserved.</p>
        <p className="text-sm mt-2">
          Department of Electrical & Computer Engineering
        </p>
      </div>
    </footer>
  );
}
