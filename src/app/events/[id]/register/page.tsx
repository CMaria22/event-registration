
export default async function EventsRegistrationPage({
  params,
}: {
  params: { id: string };
}){
const eventId = await params.id;
  return (
    <>
      <h1>Registration!</h1>
      <h2>{eventId}</h2>
    </>
  );
}