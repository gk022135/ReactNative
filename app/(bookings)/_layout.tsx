import { Stack } from 'expo-router';

export default function BookingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1e293b',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen
        name="create"
        options={{
          title: 'Create Booking',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          title: 'Booking Details',
        }}
      />
      <Stack.Screen
        name="edit/[id]"
        options={{
          title: 'Edit Booking',
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
