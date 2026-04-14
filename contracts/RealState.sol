// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract RealEstate {

    struct Property {
        uint256 totalTokens;
        uint256 profitPerToken;
        bool exists;
    }

    mapping (uint256 => Property) public properties;

    uint256 public nextPropertyId = 1;

    mapping (uint256 => mapping (address => uint256)) public balances;

    mapping(uint256 => mapping(address => uint256)) public entryProfitPerToken;

    address public owner;

    constructor() {
        owner = msg.sender;
    }

    receive() external payable {}

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    function createProperty()
        public
        onlyOwner
        returns (uint256)
    {
        uint256 propertyId = nextPropertyId;

        properties[propertyId] = Property({
            totalTokens: 1000,
            profitPerToken: 0,
            exists: true
        });

        nextPropertyId = propertyId + 1;

        return propertyId;
    }

    event TokensBought(uint256 propertyId, address buyer, uint256 amount);

    function buyTokens(uint256 propertyId, uint256 amount) public {
        Property storage prop = properties[propertyId];

        require(prop.exists, "Property does not exist");
        require(amount <= prop.totalTokens, "Not enough tokens available");

        balances[propertyId][msg.sender] += amount;

        entryProfitPerToken[propertyId][msg.sender] = prop.profitPerToken;

        prop.totalTokens -= amount;
    }

    function distributeProfit(uint256 propertyId) public payable onlyOwner {
        Property storage prop = properties[propertyId];
        require(prop.exists, "Property does not exist");

        uint256 totalSold = 1000 - prop.totalTokens;
        require(totalSold > 0, "No tokens have been sold");

        prop.profitPerToken += (msg.value * 1e18) / totalSold;
    }

    function claim(uint256 propertyId) public {
        Property storage prop = properties[propertyId];
        uint256 userBalance = balances[propertyId][msg.sender];

        require(prop.exists, "Property does not exist");
        require(userBalance > 0, "You have no tokens");

        uint256 owed = (userBalance * (prop.profitPerToken - entryProfitPerToken[propertyId][msg.sender])) / 1e18;
        require(owed > 0, "No profits to claim");

        entryProfitPerToken[propertyId][msg.sender] = prop.profitPerToken;

        (bool success, ) = msg.sender.call{value: owed}("");
        require(success, "Transfer failed");
    }

    function getPendingProfit(uint256 propertyId, address user) public view returns (uint256) {
        Property storage prop = properties[propertyId];

        uint256 userBalance = balances[propertyId][user];

        if (userBalance == 0) return 0;

        uint256 owed = (userBalance * (prop.profitPerToken - entryProfitPerToken[propertyId][user])) / 1e18;

        return owed;
    }
}