define([
    'uiComponent',
    'Magento_Customer/js/customer-data'
], function (Component, customerData) {
    'use strict';

    var SECTION = 'ecomhouse-freeshipping-goal-bar';

    /**
     * Breeze counterpart of the base module's component.
     *
     * Registered under the base component's name, so Breeze picks it up wherever the Luma
     * jsLayout declares that component. The Knockout template is loaded straight from the base
     * module - only the registration differs between the two storefronts. Behaviour is kept
     * identical to the base component on purpose; change one, change the other.
     */
    Component.extend({
        component: 'EcomHouse_FreeShippingGoalBar/js/view/goal-bar',

        defaults: {
            template: 'EcomHouse_FreeShippingGoalBar/minicart/goal-bar'
        },

        /**
         * @override
         * @returns {Object}
         */
        initialize: function () {
            this._super();
            this.state = customerData.get(SECTION);
            this.followCartUpdates();

            return this;
        },

        /**
         * Pull this section whenever the cart section runs ahead of it - some extensions refresh
         * a hardcoded list of sections after an AJAX cart update and leave the rest stale.
         *
         * @returns {void}
         */
        followCartUpdates: function () {
            var cart = customerData.get('cart'),
                self = this;

            this.pullIfStale(cart());
            cart.subscribe(function (cartData) {
                self.pullIfStale(cartData);
            });
        },

        /**
         * @param {Object} cartData
         * @returns {void}
         */
        pullIfStale: function (cartData) {
            if (Number((cartData || {}).data_id || 0) > Number(this.state().data_id || 0)) {
                customerData.reload([SECTION], false);
            }
        },

        /**
         * @returns {Boolean}
         */
        isVisible: function () {
            return !!this.state().available;
        },

        /**
         * @returns {Boolean}
         */
        isReached: function () {
            return !!this.state().eligible;
        },

        /**
         * @returns {String}
         */
        getFillWidth: function () {
            return (Number(this.state().percent) || 0) + '%';
        }
    });
});
