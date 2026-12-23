import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'aiux-dependency|calls.js': {
                        table: 'sys_aix_dependency'
                        id: '4e93ff12be91466baade8a23a2c50394'
                    }
                    'aiux-experience-page-rel|x-1885084-api-xray-api-xray-lux-dashboard': {
                        table: 'sys_aix_experience_page_rel'
                        id: '5351ea7711a8d7348510698653979a46'
                    }
                    'aiux-experience-prop|appPlatform': {
                        table: 'sys_aix_experience_properties'
                        id: '33baa1c35f707a88d0ae4ecd2554b03a'
                    }
                    'aiux-experience-prop|appTailwindCss': {
                        table: 'sys_aix_experience_properties'
                        id: '551cc715b7083cefab8d8a48107b6ef7'
                    }
                    'aiux-experience|api-xray': {
                        table: 'sys_aix_experience'
                        id: 'bff307babb345701273a3165cf940f41'
                    }
                    'aiux-layout-widget|x-1885084-api-xray-api-xray-lux-layout': {
                        table: 'sys_aix_widget'
                        id: '0351f9b02008aa37fcda3c1399b18568'
                    }
                    'aiux-layout|x-1885084-api-xray-api-xray-lux-layout': {
                        table: 'sys_aix_layout'
                        id: '4828172f51c08a27f70620cd0ac1b6af'
                    }
                    'aiux-m2m-widget-dep|x-1885084-api-xray-api-xray-lux-ai-explainer-widget|calls.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '1604e4b67dd99a5695c7871ec5a73bf9'
                    }
                    'aiux-m2m-widget-dep|x-1885084-api-xray-api-xray-lux-payload-inspector-widget|calls.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'b48225bff5f41bbf106715cb73f17a7e'
                    }
                    'aiux-page-widget|x-1885084-api-xray-api-xray-lux-dashboard': {
                        table: 'sys_aix_widget'
                        id: 'a1a5ffe3fa551c28010f9a95b7bcb076'
                    }
                    'aiux-page|x-1885084-api-xray-api-xray-lux-dashboard': {
                        table: 'sys_aix_page'
                        id: '3d6fcdd78614c5ee726ac60e2e29c4d4'
                    }
                    'aiux-project|x-1885084-api-xray-api-xray-lux': {
                        table: 'sys_aix_project'
                        id: '5834c4f58c546c3c37f58a57ceab1401'
                    }
                    'aiux-widget|x-1885084-api-xray-api-xray-lux-ai-explainer-widget': {
                        table: 'sys_aix_widget'
                        id: 'ddaa3f7cb755b63359f34ad0187e118f'
                    }
                    'aiux-widget|x-1885084-api-xray-api-xray-lux-payload-inspector-widget': {
                        table: 'sys_aix_widget'
                        id: '02ac3a1e2f73deb7348860bf4141a61c'
                    }
                    api: {
                        table: 'sys_ws_definition'
                        id: '68a658d5cd5c422ea4a3a5c4852bd451'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: 'e7964e1bddc34296a6a768f1d42386ad'
                    }
                    checks: {
                        table: 'sys_ws_definition'
                        id: '35031187b1a04d5a92675bd231ae61f7'
                    }
                    diagnostics: {
                        table: 'sys_script_include'
                        id: '288ba945d48f4a0ebe6732fe694015d6'
                    }
                    explain: {
                        table: 'sys_ws_operation'
                        id: '76554e90e537407db5599a05dc585efb'
                    }
                    fixture: {
                        table: 'sys_ws_operation'
                        id: '1f13a82f855140b499a70d60cbaad9ab'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '3262b3600b0d48e69bdb8b0d3dc2c75d'
                    }
                    probe: {
                        table: 'sys_ws_operation'
                        id: 'd52bc33f1d1243fbb5368d07eb1c8ccd'
                    }
                    rule_create: {
                        table: 'sys_security_acl'
                        id: '7d667b7a1c544b08acc4f35bfe9bb838'
                    }
                    rule_delete: {
                        table: 'sys_security_acl'
                        id: 'f5fc09b90abd4121a5b0f636321d570b'
                    }
                    rule_read: {
                        table: 'sys_security_acl'
                        id: '34c97fa72f864c21815a371b498574d8'
                    }
                    rule_write: {
                        table: 'sys_security_acl'
                        id: 'b1c05f2e75cd4e12810428b90ae1465b'
                    }
                    'src_server_api-xray-service_js': {
                        table: 'sys_module'
                        id: 'b40f2aed158b40d0afecc75521792e8f'
                    }
                    src_server_contract_js: {
                        table: 'sys_module'
                        id: 'd296bf6617e14d4d8960f4d1932b08d5'
                    }
                    src_server_explain_js: {
                        table: 'sys_module'
                        id: '4004e62aeb3a40aab3a94c08df72ee9c'
                    }
                    src_server_fixture_js: {
                        table: 'sys_module'
                        id: '73fe8fb369874aedba0bf3bef0cc7916'
                    }
                    src_server_probe_js: {
                        table: 'sys_module'
                        id: 'b9af7a2702bb43eab8b36ff79310d86d'
                    }
                    src_server_trace_js: {
                        table: 'sys_module'
                        id: '61d02aee0e4d46029baee509b2c58856'
                    }
                    trace: {
                        table: 'sys_ws_operation'
                        id: '5851d15f392641b6b8d5914d3a9f1e92'
                    }
                    validator: {
                        table: 'sys_script_include'
                        id: '904eeef9bc4b4845a240131c376fcbf0'
                    }
                    vendor_contract: {
                        table: 'x_1885084_api_xray_rule'
                        id: '16084884c8c14f6a82d4e3f7a10a6a3d'
                    }
                }
                composite: [
                    {
                        table: 'sys_documentation'
                        id: '1a583546003a487ea0d91a8bb1e4f135'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '4669df5ace7c4a0186672b88645c34ea'
                        key: {
                            name: 'x_1885084_api_xray/xray.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '5d2e9520dba24dbbbaf9ea359dd7cd9b'
                        key: {
                            application_file: '4669df5ace7c4a0186672b88645c34ea'
                            source_artifact: 'a4980aa62a234692b2e46fdac43c9baf'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '6a8ab351bdd243d5953d5f193e309076'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '8da68f6f37994c4b90e877422b6afd95'
                        key: {
                            logical_table_name: 'x_1885084_api_xray_rule'
                            col_name_string: 'integration'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: '988ec45c0a0c4def88de447b8cdeabb8'
                        key: {
                            endpoint: 'x_1885084_api_xray_inspector.do'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '9bbd7466ab614764a05e87943a72e640'
                        key: {
                            application_file: 'd837cfe122a942629405f05ef5510897'
                            source_artifact: 'a4980aa62a234692b2e46fdac43c9baf'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a0b0bb8536d14f8e84af6ccfab302ff5'
                        key: {
                            application_file: '988ec45c0a0c4def88de447b8cdeabb8'
                            source_artifact: 'a4980aa62a234692b2e46fdac43c9baf'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'a48ca2c8994d48469d1c647917ec9d3a'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                            element: 'expected_json'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'a4980aa62a234692b2e46fdac43c9baf'
                        key: {
                            name: 'x_1885084_api_xray_inspector.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'b48b52d2ac9547778aeb6601b89762d7'
                        key: {
                            name: 'aiux-source 5834c4f58c546c3c37f58a57ceab1401'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'bf3a6591a2974ee0975fdedff7bfdff6'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd837cfe122a942629405f05ef5510897'
                        key: {
                            name: 'x_1885084_api_xray/xray'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'daff85f2b361488a9e25d10f2d4fca9c'
                        key: {
                            application_file: '5834c4f58c546c3c37f58a57ceab1401'
                            source_artifact: 'b48b52d2ac9547778aeb6601b89762d7'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e03d5f2dd12a480ba59ff737417c972e'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                            element: 'integration'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e61af188756a4a20a7788a419ab3235a'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                            element: 'integration'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'e76df282bb75449d9301f0632d81deea'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                            element: 'expected_json'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'ef7f5741826e49b88a4b4c792c989447'
                        key: {
                            name: 'x_1885084_api_xray_rule'
                            element: 'NULL'
                        }
                    },
                ]
            }
        }
    }
}
