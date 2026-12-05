export default function ComingSoon({ title }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center py-24">
      <h1 className="text-2xl font-semibold text-gray-800 mb-2">{title}</h1>
      <p className="text-gray-500 text-sm max-w-sm">
        This feature isn't built yet. We'll wire it up once its backend is ready.
      </p>
    </div>
  );
}