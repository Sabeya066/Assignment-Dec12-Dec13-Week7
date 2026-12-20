//In this file we have used both page and request fixture and automated UI+API in salesforce.

import { test, expect } from "@playwright/test";
import dotenv from "dotenv"

dotenv.config({ path: "Util/Salesforce.env" });
let a_TokenOfLead: any;
let i_UrlOfLead: any;
let t_TypeOfLead: any;
let l_idOfLead: any;

test.use({ storageState: "LoginData/SF.json" })
test("Automating the lead module with API And UI", async ({ page, request }) => {

    const responseOfToken = await request.post("https://orgfarm-9bfd367051-dev-ed.develop.my.salesforce.com/services/oauth2/token",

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

    const responseOfTokenReceived = await responseOfToken.json();
    console.log(responseOfTokenReceived);

    a_TokenOfLead = responseOfTokenReceived.access_token;
    i_UrlOfLead = responseOfTokenReceived.instance_url;
    t_TypeOfLead = responseOfTokenReceived.token_type;

    const leadCreationResponse = await request.post(`${i_UrlOfLead}/services/data/v59.0/sobjects/Lead`,
        {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `${t_TypeOfLead} ${a_TokenOfLead}`
            },

            data: {
                "Salutation": "Mrs.",
                "LastName": "Kamaal",
                "Company": "CTS"
            }
        })

    const responseOfLeadCreationReceived = await leadCreationResponse.json();
    console.log(responseOfLeadCreationReceived);

    expect(leadCreationResponse.status()).toBe(201);
    l_idOfLead = responseOfLeadCreationReceived.id;

    const updateRecordResponse = await request.patch(`${i_UrlOfLead}/services/data/v59.0/sobjects/Lead/${l_idOfLead}`,

        {

            headers: {
                "Content-Type": "application/json",
                "Authorization": `${t_TypeOfLead} ${a_TokenOfLead}`
            },

            data: {
                "FirstName": "Sabe",
                "Title": "QA"
            }

        })

    expect(updateRecordResponse.status()).toBe(204);
    expect(updateRecordResponse.statusText()).toBe("No Content");

    await page.goto("https://orgfarm-9bfd367051-dev-ed.develop.lightning.force.com/lightning/page/home");

    await page.waitForLoadState("domcontentloaded");

    await page.locator("[title='App Launcher']").click();

    await page.waitForLoadState("domcontentloaded");

    await page.locator("[aria-label='View All Applications']").click();

    await page.locator("[data-label='Leads']").click();

    let searchBar = page.locator("[class='search-input-group']");
    await searchBar.click();
    await searchBar.type("Kamaal");

    await page.locator("//span[text()='Show Actions']").first().click();

    await page.getByRole("menuitem", { name: "Delete", exact: true }).click();

    await page.locator("//span[text()='Delete']").click();

    await expect(page.locator("[data-key='success']").nth(1)).toBeVisible({ timeout: 15000 });

})