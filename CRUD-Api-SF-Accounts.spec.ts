/* In this program we are performing CRUD operations in Salesforce for Account by using playwright with Api
Here we are passing the request(APIRequestContext)
 */

import { test, expect } from "@playwright/test";
import { request } from "node:http";

let a_Token: any;
let i_Url: any;
let t_Type: any;
let a_Id: any;

test.describe.serial("Running in serial mode", () => {

    test("Generating access token", async ({ request }) => {

        let responseOfToken = await request.post("https://orgfarm-9bfd367051-dev-ed.develop.my.salesforce.com/services/oauth2/token",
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

        const responseBody = await responseOfToken.json();
        console.log(responseBody);

        a_Token = responseBody.access_token;
        i_Url = responseBody.instance_url;
        t_Type = responseBody.token_type;

    })


    test("Create account in SF using Playwright with API", async ({ request }) => {

        let createResponse = await request.post(`${i_Url}/services/data/v65.0/sobjects/Account/`,
            {

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${t_Type} ${a_Token}`
                },
                data: {
                    "Name": "Raashu"
                }

            })

        let responseOfAccCreation = await createResponse.json();
        console.log(responseOfAccCreation);

        expect(createResponse.status()).toBe(201);
        expect(createResponse.statusText()).toBe("Created");
        a_Id = responseOfAccCreation.id;


    })

    test("Fetching details of Account using Playwright with API", async ({ request }) => {

        let fetchResponse = await request.get(`${i_Url}/services/data/v65.0/sobjects/Account/${a_Id}`,
            {
                headers: {
                    "Content-Type": "Application/json",
                    "Authorization": `${t_Type} ${a_Token}`

                },

            })

        let responseBodyOfFetch = await fetchResponse.json();
        console.log(responseBodyOfFetch)

        expect(fetchResponse.status()).toBe(200);
        expect(fetchResponse.statusText()).toBe('OK');

    })

    test("Update using playwright with API for Accounts", async ({ request }) => {

        let updateResponse = await request.patch(`${i_Url}/services/data/v65.0/sobjects/Account/${a_Id}`,
            {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${t_Type} ${a_Token}`
                },

                data: {
                    "Name": "IsUpdated"
                }

            })

        expect(updateResponse.status()).toBe(204);
        expect(updateResponse.statusText()).toBe("No Content");

    })

    test("Deleting Using Playwright with API for Accounts", async ({ request }) => {

        let responseOfAccDeletion = await request.delete(`${i_Url}/services/data/v65.0/sobjects/Account/${a_Id}`,
            {
                headers: {
                    "Content-Type": "Application/json",
                    "Authorization": `${t_Type} ${a_Token}`
                }

            })

        expect(responseOfAccDeletion.status()).toBe(204);
        expect(responseOfAccDeletion.statusText()).toBe("No Content");

    })


})