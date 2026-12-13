export interface LegalEntitiesForeignOwnershipRes {
  persianYearMonthInt: number;
  foreignTerminalID: string;
  foreignCardAcqId: string;
  foreignStoreName: string;
  foreignInstallLocName: string;
  foreignParentShaparakMCCTitle: string;
  foreignShaparakMCC_Title: string;
  foreignNationalCode: string;
  foreignFullName: string;
  foreignTermTypeTitle: string;
  foreignProvinceName: string;
  foreignCityName: string;
  legalTerminalID: string;
  legalCardAcqId: string;
  legalTotalAmount?: number;
  legalTotalCount?: number;
  legalStoreName: string;
  legalInstallLocName: string;
  legalParentShaparakMCCTitle: string;
  legalShaparakMCCTitle: string;
  legalNationalCode: string;
  legalFullName: string;
  legalTermTypeTitle: string;
  legalProvinceName: string;
  legalCityName: string;
}