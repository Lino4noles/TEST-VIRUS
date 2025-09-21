export { };

declare global {
  interface Window {
    OptanonActiveGroups?: string;
    OneTrust?: {
      GetDomainData?: () => {
        Groups?: {
          CustomGroupId: string;
          OptanonGroupId: string;
          GroupName: string;
        }[];
      };
    };
  }

  interface CookieGroup {
    CustomGroupId: string;
    OptanonGroupId: string;
    GroupName: string;
  }

  interface UserFormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    zipCode?: string;
  }
}
