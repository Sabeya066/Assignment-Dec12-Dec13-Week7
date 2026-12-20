

import { test, expect } from "@playwright/test";
import dotenv from "dotenv";

let a_token: any;
let i_url: any;
let t_Type: any;
let contact_Id: any;
let account_Id: any;
let case_Id: any;

test.describe.serial("Running in Serial mode", () => {

    test("Generating token for API modules in Salesforce", async ({ request }) => {

        let response = await request.post("https://orgfarm-9bfd367051-dev-ed.develop.my.salesforce.com/services/oauth2/token",
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                form: {
                    "grant_type": "client_credentials",
                    "client_id": process.env.client_id as string,
                    "client_secret": process.env.client_secret as string
                }

            })

        const responseReceived = await response.json();
        console.log(responseReceived);

        a_token = responseReceived.access_token;
        i_url = responseReceived.instance_url;;
        t_Type = responseReceived.token_type

    })

    test("Creating contact using API in SF", async ({ request }) => {

        let responseOfContactCreation = await request.post(`${i_url}/services/data/v65.0/sobjects/Contact`,
            {

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${t_Type} ${a_token}`
                },

                data: {
                    "LastName": "Surya",
                    "Salutation": "Mrs.",
                    "FirstName": "Prakash"
                }


            })

        let responseReceivedForContact = await responseOfContactCreation.json();
        console.log(responseReceivedForContact);

        expect(responseOfContactCreation.status()).toBe(201);
        expect(responseOfContactCreation.statusText()).toBe("Created")

        contact_Id = responseReceivedForContact.id;
    })

    test("Creating Account using API in SF", async ({ request }) => {

        let responseOfAccountCreation = await request.post(`${i_url}/services/data/v65.0/sobjects/Account`,
            {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${t_Type} ${a_token}`
                },
                data: {
                    "Name": "AIZA"
                }

            })
        let responseReceivedForAccount = await responseOfAccountCreation.json();
        console.log(responseReceivedForAccount);

        expect(responseOfAccountCreation.status()).toBe(201);
        expect(responseOfAccountCreation.statusText()).toBe("Created");
        account_Id = responseReceivedForAccount.id;

    })

    test("Creating Case using API in SF", async ({ request }) => {

        let responseOfCaseCreation = await request.post(`${i_url}/services/data/v65.0/sobjects/Case`,
            {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${t_Type} ${a_token}`
                },
                data: {
                    "Status": "Working",
                    "Origin": "Phone",
                    ContactId: contact_Id,
                    accountId: account_Id
                }
            })

        let responseReceivedForCase = await responseOfCaseCreation.json();
        console.log(responseReceivedForCase);

        expect(responseOfCaseCreation.status()).toBe(201);
        expect(responseOfCaseCreation.statusText()).toBe("Created");

        case_Id = responseReceivedForCase.id;
    })

    test("Fetching created case using API in SF", async ({ request }) => {

        let responseOfCaseFetching = await request.get(`${i_url}/services/data/v65.0/sobjects/Case/${case_Id}`,
            {
                headers: {
                    "Authorization": `${t_Type} ${a_token}`
                }
            })

        let responseReceivedForCaseFetching = await responseOfCaseFetching.json();
        console.log(responseReceivedForCaseFetching);

        expect(responseOfCaseFetching.status()).toBe(200);
        expect(responseOfCaseFetching.statusText()).toBe("OK");

    })

    test("Updating created case using API in SF", async ({ request }) => {

        let responseOfCaseUpdating = await request.patch(`${i_url}/services/data/v65.0/sobjects/Case/${case_Id}`,
            {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${t_Type} ${a_token}`
                },
                data: {
                    "Status": "Escalated"
                }
            })
        let responseReceivedForCaseUpdating = await responseOfCaseUpdating.json();
        console.log(responseReceivedForCaseUpdating);

        expect(responseOfCaseUpdating.status()).toBe(204);
        expect(responseOfCaseUpdating.statusText()).toBe("No Content");
    })

    test("Deleting created case using API in SF", async ({ request }) => {

        let responseOfCaseDeleting = await request.delete(`${i_url}/services/data/v65.0/sobjects/Case/${case_Id}`,
            {
                headers: {
                    "Authorization": `${t_Type} ${a_token}`
                }
            })

        expect(responseOfCaseDeleting.status()).toBe(204);
        expect(responseOfCaseDeleting.statusText()).toBe("No Content");

    })

})