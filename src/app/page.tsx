export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          Robotics Lab Control System
        </h1>
        <p className="text-center text-gray-600">
          Team-based access control and device management system
        </p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Dashboard</h2>
            <p className="text-gray-600">View team activity and device status</p>
          </div>
          <div className="p-6 border rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Device Control</h2>
            <p className="text-gray-600">Manage lab devices and automation</p>
          </div>
        </div>
      </div>
    </main>
  );
}
