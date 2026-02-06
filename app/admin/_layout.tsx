import { Slot } from 'expo-router';
import AdminLayout from '@/components/admin/AdminLayout'; // Ajusta la ruta si es necesario

export default function Layout() {
    return (
        <AdminLayout>
            <Slot />
        </AdminLayout>
    );
}
