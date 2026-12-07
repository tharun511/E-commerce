package com.oil.ecommerce.service;

import com.oil.ecommerce.dto.CheckoutRequest;
import com.oil.ecommerce.dto.OrderStatusUpdateRequest;
import com.oil.ecommerce.entity.*;
import com.oil.ecommerce.exception.BadRequestException;
import com.oil.ecommerce.exception.ResourceNotFoundException;
import com.oil.ecommerce.repository.CartItemRepository;
import com.oil.ecommerce.repository.OrderRepository;
import com.oil.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private static final BigDecimal FLAT_SHIPPING_FEE = new BigDecimal("5.00");
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("35.00");
    private static final BigDecimal TAX_RATE = new BigDecimal("0.07"); // 7%

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final CartService cartService;
    private final ProductService productService;

    @Transactional
    public Order checkout(Long userId, CheckoutRequest request) {
        List<CartItem> cartItems = cartItemRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Your cart is empty");
        }

        validateStockAvailability(cartItems);

        Order order = new Order();
        User user = userRepository.getReferenceById(userId);
        order.setUser(user);
        order.setCustomerEmail(user.getEmail());
        order.setShippingAddress(request.getShippingAddress());
        order.setShippingCity(request.getShippingCity());
        order.setShippingZip(request.getShippingZip());
        order.setContactPhone(request.getContactPhone());
        order.setPaymentMethod(request.getPaymentMethod());
        order.setPaymentStatus("COD".equalsIgnoreCase(request.getPaymentMethod()) ? "PENDING" : "PAID");
        order.setOrderNumber(generateOrderNumber());

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();
            BigDecimal unitPrice = cartService.effectivePrice(product);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setLineTotal(lineTotal);

            order.getItems().add(orderItem);
            subtotal = subtotal.add(lineTotal);

            productService.decreaseStock(product, cartItem.getQuantity());
        }

        BigDecimal shippingFee = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? BigDecimal.ZERO : FLAT_SHIPPING_FEE;
        BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, java.math.RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(shippingFee).add(tax);

        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setTax(tax);
        order.setTotalAmount(total);

        Order saved = orderRepository.save(order);

        cartService.clearCart(userId);

        return saved;
    }

    private void validateStockAvailability(List<CartItem> cartItems) {
        for (CartItem item : cartItems) {
            if (item.getProduct().getStockQuantity() < item.getQuantity()) {
                throw new BadRequestException("'" + item.getProduct().getName() + "' only has "
                        + item.getProduct().getStockQuantity() + " left in stock");
            }
        }
    }

    public List<Order> getOrdersForUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order getOrderByNumber(String orderNumber, Long requestingUserId, boolean isAdmin) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        if (!isAdmin && !order.getUser().getId().equals(requestingUserId)) {
            throw new BadRequestException("This order does not belong to you");
        }
        return order;
    }

    public Page<Order> getAllOrders(Pageable pageable) {
        return orderRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Order updateStatus(Long orderId, OrderStatusUpdateRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        order.setStatus(request.getStatus());
        if (request.getStatus() == OrderStatus.DELIVERED) {
            order.setPaymentStatus("PAID");
        }
        return orderRepository.save(order);
    }

    private String generateOrderNumber() {
        // Use timestamp with random suffix to avoid collisions
        long timestamp = System.currentTimeMillis();
        int random = (int) (Math.random() * 10000);
        return "CC-" + timestamp + "-" + random;
    }
}
