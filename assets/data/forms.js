/* Application form fields. common = every service; cats = per category; svc = per service. Field: k key, l label, t type, o options, r required. Edit freely. */
window.FORMS={
"common": [
{
"k": "name",
"l": "Full name (as in documents)",
"t": "text",
"r": 1
},
{
"k": "fname",
"l": "Father / Husband name",
"t": "text"
},
{
"k": "dob",
"l": "Date of birth",
"t": "date"
},
{
"k": "gender",
"l": "Gender",
"t": "select",
"o": [
"Male",
"Female",
"Other"
]
},
{
"k": "mobile",
"l": "Mobile number",
"t": "tel",
"r": 1
},
{
"k": "email",
"l": "Email",
"t": "email"
},
{
"k": "aadhaar",
"l": "Aadhaar number (masked on prints)",
"t": "text"
},
{
"k": "address",
"l": "Address (house, street, area)",
"t": "textarea"
},
{
"k": "city",
"l": "Village / Town / City",
"t": "text"
},
{
"k": "district",
"l": "District",
"t": "text"
},
{
"k": "state",
"l": "State",
"t": "text"
},
{
"k": "pin",
"l": "PIN code",
"t": "text"
}
],
"cats": {
"Aadhaar & ID": [
{
"k": "chg",
"l": "Details to update / change requested",
"t": "textarea"
},
{
"k": "altmob",
"l": "Alternate mobile",
"t": "tel"
}
],
"Driving & Vehicle": [
{
"k": "dl",
"l": "Driving licence number",
"t": "text"
},
{
"k": "veh",
"l": "Vehicle registration number",
"t": "text"
},
{
"k": "vclass",
"l": "Vehicle class",
"t": "select",
"o": [
"MCWG (motorcycle with gear)",
"MCWOG (motorcycle without gear)",
"LMV (car)",
"Transport",
"Other"
]
},
{
"k": "bg",
"l": "Blood group",
"t": "select",
"o": [
"A+",
"A-",
"B+",
"B-",
"O+",
"O-",
"AB+",
"AB-"
]
}
],
"Certificates": [
{
"k": "casteCat",
"l": "Category / caste",
"t": "text"
},
{
"k": "religion",
"l": "Religion",
"t": "text"
},
{
"k": "income",
"l": "Annual family income (Rs)",
"t": "number"
},
{
"k": "occupation",
"l": "Occupation",
"t": "text"
},
{
"k": "purpose",
"l": "Purpose of certificate",
"t": "text"
},
{
"k": "prevcert",
"l": "Previous certificate number (if any)",
"t": "text"
}
],
"Govt Schemes": [
{
"k": "bank",
"l": "Bank name",
"t": "text"
},
{
"k": "ifsc",
"l": "IFSC code",
"t": "text"
},
{
"k": "acc",
"l": "Bank account number",
"t": "text"
},
{
"k": "nominee",
"l": "Nominee name",
"t": "text"
},
{
"k": "nomrel",
"l": "Nominee relation",
"t": "text"
}
],
"Passport & Voter": [
{
"k": "mother",
"l": "Mother's name",
"t": "text"
},
{
"k": "pob",
"l": "Place of birth",
"t": "text"
},
{
"k": "marital",
"l": "Marital status",
"t": "select",
"o": [
"Single",
"Married",
"Divorced",
"Widowed"
]
},
{
"k": "edu",
"l": "Education",
"t": "text"
},
{
"k": "idmark",
"l": "Identification mark",
"t": "text"
},
{
"k": "spouse",
"l": "Spouse name",
"t": "text"
}
],
"Business & Licence": [
{
"k": "biz",
"l": "Business / firm name",
"t": "text",
"r": 1
},
{
"k": "btype",
"l": "Type",
"t": "select",
"o": [
"Proprietorship",
"Partnership",
"LLP",
"Private Limited",
"OPC",
"Other"
]
},
{
"k": "pan",
"l": "PAN number",
"t": "text"
},
{
"k": "bizaddr",
"l": "Business address",
"t": "textarea"
},
{
"k": "activity",
"l": "Business activity",
"t": "text"
},
{
"k": "turnover",
"l": "Expected annual turnover (Rs)",
"t": "number"
},
{
"k": "bizemail",
"l": "Business email",
"t": "email"
}
],
"Legal & Documents": [
{
"k": "partyb",
"l": "Second party name",
"t": "text"
},
{
"k": "details",
"l": "Details / matter to be written",
"t": "textarea",
"r": 1
},
{
"k": "witness1",
"l": "Witness 1 name",
"t": "text"
},
{
"k": "witness2",
"l": "Witness 2 name",
"t": "text"
}
]
},
"svc": {
"aadhaar_address_update": [
{
"k": "addrproof",
"l": "Address proof type",
"t": "select",
"o": [
"Rent agreement",
"Electricity bill",
"Bank passbook",
"Ration card",
"Other"
]
}
],
"aadhaar_npci_link": [
{
"k": "bankn",
"l": "Bank name",
"t": "text",
"r": 1
},
{
"k": "branch",
"l": "Branch / IFSC",
"t": "text"
}
],
"aadhaar_pan_link": [
{
"k": "pan",
"l": "PAN number",
"t": "text",
"r": 1
}
],
"voter_aadhaar_link": [
{
"k": "epic",
"l": "Voter ID (EPIC) number",
"t": "text",
"r": 1
}
],
"dl_aadhaar_link": [
{
"k": "dl",
"l": "Driving licence number",
"t": "text",
"r": 1
}
],
"rc_aadhaar_link": [
{
"k": "veh",
"l": "Vehicle registration number",
"t": "text",
"r": 1
}
],
"fastag_kyv": [
{
"k": "veh",
"l": "Vehicle number",
"t": "text",
"r": 1
},
{
"k": "fastag",
"l": "FASTag ID / tag number",
"t": "text"
}
],
"aadhaar_deactivation": [
{
"k": "reason",
"l": "Reason for deactivation",
"t": "textarea"
}
],
"learners_license": [
{
"k": "qual",
"l": "Education qualification",
"t": "text"
}
],
"permanent_dl": [
{
"k": "ll",
"l": "Learner licence number",
"t": "text",
"r": 1
},
{
"k": "lldate",
"l": "Learner licence issue date",
"t": "date"
}
],
"international_driving_license_permit_idp": [
{
"k": "passport",
"l": "Passport number",
"t": "text",
"r": 1
},
{
"k": "country",
"l": "Travel country",
"t": "text"
}
],
"hsrp": [
{
"k": "chassis",
"l": "Chassis number (last 5)",
"t": "text"
},
{
"k": "engine",
"l": "Engine number (last 5)",
"t": "text"
},
{
"k": "fuel",
"l": "Fuel type",
"t": "select",
"o": [
"Petrol",
"Diesel",
"CNG",
"Electric"
]
}
],
"vehicle_challan_payment": [
{
"k": "challan",
"l": "Challan number",
"t": "text",
"r": 1
}
],
"puc_download_pollution": [
{
"k": "chassis",
"l": "Chassis number (last 5)",
"t": "text"
}
],
"color_code_sticker": [
{
"k": "fuel",
"l": "Fuel type",
"t": "select",
"o": [
"Petrol",
"Diesel",
"CNG",
"Electric"
]
},
{
"k": "regyear",
"l": "Registration year",
"t": "text"
}
],
"domicile_certificate_maharashtra": [
{
"k": "years",
"l": "Years of residence in the state",
"t": "number"
}
],
"senior_citizen_card_andhra_pradesh": [
{
"k": "ageproof",
"l": "Age proof document",
"t": "select",
"o": [
"Aadhaar",
"Birth certificate",
"School certificate",
"Other"
]
}
],
"senior_citizen_card_assam": [
{
"k": "ageproof",
"l": "Age proof document",
"t": "select",
"o": [
"Aadhaar",
"Birth certificate",
"School certificate",
"Other"
]
}
],
"senior_citizen_card_karnataka": [
{
"k": "ageproof",
"l": "Age proof document",
"t": "select",
"o": [
"Aadhaar",
"Birth certificate",
"School certificate",
"Other"
]
}
],
"senior_citizen_card_maharashtra": [
{
"k": "ageproof",
"l": "Age proof document",
"t": "select",
"o": [
"Aadhaar",
"Birth certificate",
"School certificate",
"Other"
]
}
],
"7_12_extract_8a_digital_property_card": [
{
"k": "survey",
"l": "Survey / Gat / Khasra number",
"t": "text",
"r": 1
},
{
"k": "village",
"l": "Village",
"t": "text"
},
{
"k": "taluka",
"l": "Taluka",
"t": "text"
}
],
"pcc": [
{
"k": "passportno",
"l": "Passport number",
"t": "text"
},
{
"k": "country",
"l": "Country for which PCC is needed",
"t": "text"
}
],
"police_clearance_certificate": [
{
"k": "passportno",
"l": "Passport number",
"t": "text"
},
{
"k": "country",
"l": "Country for which certificate is needed",
"t": "text"
}
],
"background_verification": [
{
"k": "employer",
"l": "Employer / company name",
"t": "text"
},
{
"k": "empid",
"l": "Employee ID",
"t": "text"
},
{
"k": "period",
"l": "Check period (years)",
"t": "number"
}
],
"pm_kisan_samman_nidhi": [
{
"k": "land",
"l": "Land survey / khasra number",
"t": "text"
},
{
"k": "area",
"l": "Land area",
"t": "text"
}
],
"pm_kisan_ekyc_mobile_update": [
{
"k": "land",
"l": "Land survey / khasra number",
"t": "text"
}
],
"farmer_id_creation": [
{
"k": "land",
"l": "Land survey / khasra number",
"t": "text"
},
{
"k": "area",
"l": "Land area",
"t": "text"
}
],
"apaar_id": [
{
"k": "institute",
"l": "School / college name",
"t": "text"
},
{
"k": "class",
"l": "Class / course",
"t": "text"
}
],
"atal_pension_yojana": [
{
"k": "pension",
"l": "Pension amount per month (Rs)",
"t": "select",
"o": [
"1000",
"2000",
"3000",
"4000",
"5000"
]
}
],
"udid_service": [
{
"k": "disability",
"l": "Type of disability",
"t": "text"
},
{
"k": "pct",
"l": "Disability %",
"t": "number"
}
],
"e_shram_card": [
{
"k": "occ",
"l": "Occupation",
"t": "text"
}
],
"lpg_kyc_pmuy": [
{
"k": "consumer",
"l": "LPG consumer number",
"t": "text"
},
{
"k": "distributor",
"l": "Distributor name",
"t": "text"
}
],
"maha_dbt_scholarship": [
{
"k": "institute",
"l": "Institute name",
"t": "text"
},
{
"k": "course",
"l": "Course",
"t": "text"
},
{
"k": "marks",
"l": "Last exam marks %",
"t": "number"
}
],
"epfo_nomination": [
{
"k": "uan",
"l": "UAN number",
"t": "text",
"r": 1
}
],
"pm_internship_registration": [
{
"k": "qualification",
"l": "Highest qualification",
"t": "text"
}
],
"samagra_e_kyc": [
{
"k": "samagra",
"l": "Samagra ID",
"t": "text",
"r": 1
}
],
"abha_service": [
{
"k": "members",
"l": "Family members",
"t": "number"
}
],
"ayushman_service": [
{
"k": "members",
"l": "Family members",
"t": "number"
},
{
"k": "ration",
"l": "Ration card number",
"t": "text"
}
],
"passport_renewal": [
{
"k": "oldpp",
"l": "Old passport number",
"t": "text",
"r": 1
},
{
"k": "exp",
"l": "Old passport expiry date",
"t": "date"
}
],
"new_voter_card": [
{
"k": "assembly",
"l": "Assembly constituency",
"t": "text"
}
],
"voter_card_correction": [
{
"k": "epic",
"l": "EPIC number",
"t": "text",
"r": 1
},
{
"k": "corr",
"l": "Correction required",
"t": "textarea",
"r": 1
}
],
"fssai_food_license_renewal": [
{
"k": "foodtype",
"l": "Food business type",
"t": "text"
},
{
"k": "lic",
"l": "Existing licence number",
"t": "text",
"r": 1
}
],
"fssai_new_food_license": [
{
"k": "foodtype",
"l": "Food business type",
"t": "text"
}
],
"gstin_verification": [
{
"k": "gstin",
"l": "GSTIN",
"t": "text",
"r": 1
}
],
"dsc_registration": [
{
"k": "dsctype",
"l": "DSC class",
"t": "select",
"o": [
"Class 3",
"Class 3 + DGFT"
]
}
],
"llp_registration": [
{
"k": "llpnames",
"l": "Proposed LLP names (2 or 3)",
"t": "textarea"
},
{
"k": "partners",
"l": "Number of partners",
"t": "number"
}
],
"opc_registration": [
{
"k": "opcnames",
"l": "Proposed company names (2 or 3)",
"t": "textarea"
},
{
"k": "nomineen",
"l": "Nominee name",
"t": "text"
}
],
"udyam_registration": [
{
"k": "employees",
"l": "Number of employees",
"t": "number"
}
],
"shopact": [
{
"k": "employees",
"l": "Number of employees",
"t": "number"
}
],
"rental_agreement_commercial_residential": [
{
"k": "property",
"l": "Property address",
"t": "textarea",
"r": 1
},
{
"k": "rent",
"l": "Monthly rent (Rs)",
"t": "number"
},
{
"k": "deposit",
"l": "Security deposit (Rs)",
"t": "number"
},
{
"k": "start",
"l": "Start date",
"t": "date"
},
{
"k": "months",
"l": "Duration (months)",
"t": "number"
}
],
"name_change_gazette": [
{
"k": "oldname",
"l": "Old name",
"t": "text",
"r": 1
},
{
"k": "newname",
"l": "New name",
"t": "text",
"r": 1
},
{
"k": "reason",
"l": "Reason",
"t": "text"
}
],
"mobile_phone_lost_complaint": [
{
"k": "imei1",
"l": "IMEI 1",
"t": "text"
},
{
"k": "imei2",
"l": "IMEI 2",
"t": "text"
},
{
"k": "model",
"l": "Phone make / model",
"t": "text"
},
{
"k": "lostdate",
"l": "Date lost",
"t": "date"
},
{
"k": "place",
"l": "Place lost",
"t": "text"
}
],
"will": [
{
"k": "beneficiaries",
"l": "Beneficiaries and share",
"t": "textarea"
}
],
"power_of_attorney": [
{
"k": "agent",
"l": "Attorney (agent) name",
"t": "text",
"r": 1
},
{
"k": "powers",
"l": "Powers given",
"t": "textarea"
}
],
"ckyc": [
{
"k": "occ",
"l": "Occupation",
"t": "text"
},
{
"k": "incomer",
"l": "Annual income",
"t": "text"
}
],
"affidavit_creation": [
{
"k": "purpose",
"l": "Purpose of affidavit",
"t": "text",
"r": 1
}
],
"noc": [
{
"k": "issuedto",
"l": "NOC issued to",
"t": "text"
},
{
"k": "purpose",
"l": "Purpose",
"t": "text"
}
]
}
};
