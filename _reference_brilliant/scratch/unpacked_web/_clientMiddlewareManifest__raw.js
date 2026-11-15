self.__MIDDLEWARE_MATCHERS = [
    {
        "regexp": "^(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!_next\\/)[^/.]{1,}))\\/welcome\\/signup\\/(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
        "originalSource": "/welcome/signup/"
    },
    {
        "regexp": "^(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!_next\\/)[^/.]{1,}))\\/wiki(?:\\/([^\\/#\\?]+?))\\/(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
        "originalSource": "/wiki/:slug/"
    }
];
if (self.__MIDDLEWARE_MATCHERS_CB) {
    self.__MIDDLEWARE_MATCHERS_CB();
}
