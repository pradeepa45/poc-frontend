export function backendUrl(): string {
    let url = import.meta.env.VITE_BACKEND_URL || "http://localhost";
    let backendPort = import.meta.env.BACKEND_PORT || "5555";
    let mode = import.meta.env.VITE_ENV;
    console.log("mode:", mode);
  if (mode && mode === 'prod') {
    url = import.meta.env.VITE_EC2_URL;
  }
  console.log("Backend URL:", url);
  return url + ":" + backendPort;
}