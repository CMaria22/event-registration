import RegistrationsCatalog from "@/components/registrations-page/RegistrationsCatalog";
import { UserSelector } from "@/components/user/UserSelector";


export default async function MyRegistrationPage() {


  return (
    <>
      <UserSelector />
      <RegistrationsCatalog  />
    </>
  );
}
