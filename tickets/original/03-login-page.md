# User story

As a recruiter or user
I want to have a login page
So that I can access my dashboard

# Description

If a user or recruiter open the web page, and he is not still logged in. The system should redirect the user to the login page.

After logging in, the user/recruiter should be redirected to his dashboard. At this point, the dash board will be empty.

To be able to add users to the system, we need to have a seed created. This seed will create the admin user that, in the future, will be able to add more user. The admin user will have access to the recruiters functionality plus the option of create users. Add the admin user's data to the env file in the backend folder to know what are the values we should to use for testing the platform manually.