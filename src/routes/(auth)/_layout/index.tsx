import HomePage from '@/components/home';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(auth)/_layout/')({
  component: RouteComponent,
});

function RouteComponent() {
  return <HomePage />;
}
