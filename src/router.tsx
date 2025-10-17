// FILE: src/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./shared/AppLayout";
import ContactsListPageV2 from "./views/contacts/ContactsListPageV2"; // ⬅️ default import
import ContactDetailsPageV2 from "./views/contacts/ContactDetailsPageV2"; // default import too

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <ContactsListPageV2 /> },
      { path: "/contacts/:id", element: <ContactDetailsPageV2 mode="page" /> },
    ],
  },
]);
