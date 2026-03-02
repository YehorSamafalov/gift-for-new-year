// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract OrderTracking {
    enum OrderStatus { Pending, Processing, Shipped, Delivered }
    
    struct Order {
        string orderId;
        address customer;
        OrderStatus status;
        uint256 createdAt;
        uint256 updatedAt;
        bool exists;
    }
    
    mapping(string => Order) public orders;
    mapping(address => string[]) public customerOrders;
    
    address public owner;
    mapping(address => bool) public authorizedCompanies;
    
    event OrderCreated(string indexed orderId, address indexed customer, uint256 timestamp);
    event OrderStatusUpdated(string indexed orderId, OrderStatus status, uint256 timestamp);
    event CompanyAuthorized(address indexed company);
    event CompanyRevoked(address indexed company);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier onlyAuthorized() {
        require(msg.sender == owner || authorizedCompanies[msg.sender], "Not authorized");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function authorizeCompany(address company) external onlyOwner {
        authorizedCompanies[company] = true;
        emit CompanyAuthorized(company);
    }
    
    function revokeCompany(address company) external onlyOwner {
        authorizedCompanies[company] = false;
        emit CompanyRevoked(company);
    }
    
    function createOrder(string memory orderId, address customer) external onlyAuthorized {
        require(!orders[orderId].exists, "Order already exists");
        
        orders[orderId] = Order({
            orderId: orderId,
            customer: customer,
            status: OrderStatus.Pending,
            createdAt: block.timestamp,
            updatedAt: block.timestamp,
            exists: true
        });
        
        customerOrders[customer].push(orderId);
        
        emit OrderCreated(orderId, customer, block.timestamp);
    }
    
    function updateOrderStatus(string memory orderId, OrderStatus newStatus) external onlyAuthorized {
        require(orders[orderId].exists, "Order does not exist");
        require(uint8(newStatus) > uint8(orders[orderId].status), "Cannot downgrade status");
        
        orders[orderId].status = newStatus;
        orders[orderId].updatedAt = block.timestamp;
        
        emit OrderStatusUpdated(orderId, newStatus, block.timestamp);
    }
    
    function getOrderStatus(string memory orderId) external view returns (OrderStatus) {
        require(orders[orderId].exists, "Order does not exist");
        return orders[orderId].status;
    }
    
    function getOrder(string memory orderId) external view returns (
        string memory,
        address,
        OrderStatus,
        uint256,
        uint256
    ) {
        require(orders[orderId].exists, "Order does not exist");
        Order memory order = orders[orderId];
        return (
            order.orderId,
            order.customer,
            order.status,
            order.createdAt,
            order.updatedAt
        );
    }
    
    function getCustomerOrders(address customer) external view returns (string[] memory) {
        return customerOrders[customer];
    }
}
