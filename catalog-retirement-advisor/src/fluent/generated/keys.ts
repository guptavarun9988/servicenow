import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'aiux-experience-page-rel|x-1885084-kde-knowledge-dead-ends-dashboard': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'fac89427c3dc1e7350e6baff34e40751'
                    }
                    'aiux-experience-prop|appPlatform': {
                        table: 'sys_aix_experience_properties'
                        id: '7562c594ce9add2937cf56708da77338'
                    }
                    'aiux-experience-prop|appTailwindCss': {
                        table: 'sys_aix_experience_properties'
                        id: 'fa15a42c581375b5f6b036f69b0e5b0c'
                    }
                    'aiux-experience|knowledge-dead-ends': {
                        table: 'sys_aix_experience'
                        id: '4ca7870735ce5d2b22839a0001e158aa'
                    }
                    'aiux-layout-widget|x-1885084-kde-knowledge-dead-ends-layout': {
                        table: 'sys_aix_widget'
                        id: 'a6bc71b82633a48f53c57ac24d26ded8'
                    }
                    'aiux-layout|x-1885084-kde-knowledge-dead-ends-layout': {
                        table: 'sys_aix_layout'
                        id: '862f4dd9c9e4038d3d92e62842d6958c'
                    }
                    'aiux-page-widget|x-1885084-kde-knowledge-dead-ends-dashboard': {
                        table: 'sys_aix_widget'
                        id: '14c6d57eb54a8326c6af2990186fbf54'
                    }
                    'aiux-page|x-1885084-kde-knowledge-dead-ends-dashboard': {
                        table: 'sys_aix_page'
                        id: 'b61d67d77ff9cd479d34a28e099d46a5'
                    }
                    'aiux-project|x-1885084-kde-knowledge-dead-ends': {
                        table: 'sys_aix_project'
                        id: '13943da224ac3033a9e55bca4ee77213'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: 'a95f115658464dbf88769f72db58ab8a'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '64042969267e4b53be1d31607b646e91'
                    }
                    review_access: {
                        table: 'sys_security_acl'
                        id: '8e0362fbac2d49f4b3bdf74c35c16f66'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '1414aa0c85474a46a8a69640c069d3c7'
                        key: {
                            application_file: '2550bf0812e34ecca1c7e515af2d87c4'
                            source_artifact: '185a5f801edf4692ac0affcd44add5ea'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: '185a5f801edf4692ac0affcd44add5ea'
                        key: {
                            name: 'x_1885084_kde_review.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '2550bf0812e34ecca1c7e515af2d87c4'
                        key: {
                            name: 'x_1885084_kde/kde'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '35a18fee3e6d4624aac19fdc3871ead6'
                        key: {
                            application_file: 'cad8a8797c8b471999040519326a93b9'
                            source_artifact: '185a5f801edf4692ac0affcd44add5ea'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: '59113ea1c30d4e0f9dfdbbe38994a829'
                        key: {
                            name: 'aiux-source 13943da224ac3033a9e55bca4ee77213'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: '665c472632fa4dd6a61178572f550302'
                        key: {
                            endpoint: 'x_1885084_kde_review.do'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '9a8f07a5427342c1b6f1c4004d3993cc'
                        key: {
                            application_file: '13943da224ac3033a9e55bca4ee77213'
                            source_artifact: '59113ea1c30d4e0f9dfdbbe38994a829'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'cad8a8797c8b471999040519326a93b9'
                        key: {
                            name: 'x_1885084_kde/kde.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'dd11332f6c644dcb91543b8f6c9f3f77'
                        key: {
                            application_file: '665c472632fa4dd6a61178572f550302'
                            source_artifact: '185a5f801edf4692ac0affcd44add5ea'
                        }
                    },
                ]
            }
        }
    }
}
