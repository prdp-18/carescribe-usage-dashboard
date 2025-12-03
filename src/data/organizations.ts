export interface Organization {
  organization_id: string;
  name: string;
}

export const ORGANIZATIONS: Organization[] = [
  { "organization_id": "8", "name": "Gunam" },
  { "organization_id": "9", "name": "General Hospital" },
  { "organization_id": "10", "name": "Peninsula Dental" },
  { "organization_id": "11", "name": "Simmer Internal 2" },
  { "organization_id": "12", "name": "Demo Account" },
  { "organization_id": "13", "name": "Demo Account" },
  { "organization_id": "14", "name": "RagulMed" },
  { "organization_id": "15", "name": "Center for Implant Dentistry Office" },
  { "organization_id": "16", "name": "Google" },
  { "organization_id": "17", "name": "Google" },
  { "organization_id": "18", "name": "Facebook" },
  { "organization_id": "19", "name": "ABC MEDICAL CLINIC" },
  { "organization_id": "20", "name": "Internal Medscribe Team" },
  { "organization_id": "21", "name": "Internal AI" },
  { "organization_id": "22", "name": "EzhilDiabetic centre" },
  { "organization_id": "23", "name": "Accudental" },
  { "organization_id": "24", "name": "test" },
  { "organization_id": "25", "name": "ragul" },
  { "organization_id": "26", "name": "Gayathri" },
  { "organization_id": "27", "name": "Santa Clara" },
  { "organization_id": "28", "name": "East San Jose" },
  { "organization_id": "29", "name": "South San Jose" },
  { "organization_id": "30", "name": "Watsonville" },
  { "organization_id": "31", "name": "salinas" },
  { "organization_id": "32", "name": "seaside" },
  { "organization_id": "33", "name": "gilroy" },
  { "organization_id": "34", "name": "northerndental" },
  { "organization_id": "35", "name": "Velan" },
  { "organization_id": "38", "name": "nothing" },
  { "organization_id": "40", "name": "priyanth" },
  { "organization_id": "41", "name": "LA. VA. MIND CARE" },
  { "organization_id": "42", "name": "testingOrg1" },
  { "organization_id": "44", "name": "Olympia hospital" },
  { "organization_id": "45", "name": "Simmer Internal 2\t" },
  { "organization_id": "46", "name": "testingOrg2" },
  { "organization_id": "47", "name": "Godrej Memorial Hospital" },
  { "organization_id": "48", "name": "wockhardt hospital " },
  { "organization_id": "49", "name": "Neuro One" },
  { "organization_id": "50", "name": "Bharathy Infinity Hospital" },
  { "organization_id": "51", "name": "Testing QA" },
  { "organization_id": "52", "name": "Aostasoftware" },
  { "organization_id": "53", "name": "Updated Example Hospital" },
  { "organization_id": "54", "name": "Updated Example Hospital" },
  { "organization_id": "55", "name": "Test Care Hospital" },
  { "organization_id": "56", "name": "Test Care Hospital" },
  { "organization_id": "57", "name": "Test Care Hospital" },
  { "organization_id": "58", "name": "Test Hospital" },
  { "organization_id": "59", "name": "Test Hospital" },
  { "organization_id": "60", "name": "General Hospital" },
  { "organization_id": "61", "name": "Test Hospital" },
  { "organization_id": "62", "name": "Gunam Super Speciality Hospital" },
  { "organization_id": "63", "name": "Lotus Hospitals" },
  { "organization_id": "64", "name": "Care24 hospital" },
  { "organization_id": "65", "name": "Indo States health" },
  { "organization_id": "66", "name": "DOCTOR UNCLE FAMILY CLINIC " },
  { "organization_id": "67", "name": "Gunam Super Speciality Hospital" },
  { "organization_id": "68", "name": "Aspire " },
  { "organization_id": "69", "name": "Testing QA" },
  { "organization_id": "70", "name": "QATeam" },
  { "organization_id": "71", "name": "Aosta India Private Limited" },
  { "organization_id": "72", "name": "client demo" },
  { "organization_id": "73", "name": "Yasodha healthcare services pvt ltd" },
  { "organization_id": "74", "name": "carescribe mobile app" },
  { "organization_id": "78", "name": "Sunrise Hospital" },
  { "organization_id": "79", "name": "My Clinic" },
  { "organization_id": "80", "name": "Test Clinic" },
  { "organization_id": "81", "name": "Demo Clinic" },
  { "organization_id": "82", "name": "Ramya Clinic" },
  { "organization_id": "83", "name": "General Hospital" },
  { "organization_id": "84", "name": "DR HMS" },
  { "organization_id": "85", "name": "GEM Hospital" },
  { "organization_id": "86", "name": "KMCH – Main Center" },
  { "organization_id": "87", "name": " Vadamalayan Hospital" },
  { "organization_id": "89", "name": "rajesh" },
  { "organization_id": "90", "name": "Hospital Test" },
  { "organization_id": "91", "name": "testing" },
  { "organization_id": "92", "name": "testing" },
  { "organization_id": "93", "name": "Test1" },
  { "organization_id": "94", "name": "testing" },
  { "organization_id": "95", "name": "Test2" },
  { "organization_id": "96", "name": "testing" },
  { "organization_id": "97", "name": "QAtest" },
  { "organization_id": "98", "name": "Priyanth S" },
  { "organization_id": "99", "name": "testcadd" },
  { "organization_id": "100", "name": "testing" },
  { "organization_id": "101", "name": "testcadd" },
  { "organization_id": "102", "name": "Priyanth S" },
  { "organization_id": "103", "name": "Test3" },
  { "organization_id": "104", "name": "Demo Client " },
  { "organization_id": "105", "name": "Jubilee Mission Medical College Hospital" },
  { "organization_id": "106", "name": "carescribe mobile app2" },
  { "organization_id": "107", "name": "Yenepoya Specialty Hospital" },
  { "organization_id": "108", "name": "Demo Carescribe" },
  { "organization_id": "109", "name": "Test New" },
  { "organization_id": "110", "name": "Gunam Hospital Krishnagiri" }
];

/**
 * Get organization name by ID
 */
export function getOrganizationName(orgId: string): string | undefined {
  const org = ORGANIZATIONS.find(o => o.organization_id === orgId);
  return org?.name;
}

/**
 * Get organization by ID
 */
export function getOrganization(orgId: string): Organization | undefined {
  return ORGANIZATIONS.find(o => o.organization_id === orgId);
}

/**
 * Get all organizations
 */
export function getAllOrganizations(): Organization[] {
  return ORGANIZATIONS;
}

