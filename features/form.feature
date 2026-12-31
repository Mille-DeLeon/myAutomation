Feature: Practice site form

  Scenario: Fill in name, email and phone with random data
    Given I open the home page
    When I enter a random name
    And I enter a random email
    And I enter a random phone number
    And I enter a random address
    And I select a gender
    Then the form should show the entered values

  Scenario: Select days by clicking their checkboxes
    Given I open the home page
    When I select the days "Monday, Wednesday, Friday"
    Then only those days should be checked

  Scenario: Select a country from the dropdown
    Given I open the home page
    When I select the country "Japan"
    Then the selected country should be "Japan"
